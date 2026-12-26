import { randomUUID } from "node:crypto";
import type { FastifyBaseLogger } from "fastify";
import type { Prisma, PrismaClient } from "../../generated/prisma/client.js";
import {
	buildForumPurgeUrl,
	type CachePurgeProvider,
	type CachePurgeResult,
	type ForumPurgeTarget,
	type ForumPurgeTargetKind,
	forumPurgeTargetKindSchema,
	forumPurgeTargetSchema,
} from "../../lib/cloudflare-purge.js";

const DEFAULT_LEASE_SECONDS = 30;
const DEFAULT_MAX_ATTEMPTS = 8;
const DEFAULT_BASE_BACKOFF_MS = 2_000;
const DEFAULT_MAX_BACKOFF_MS = 300_000;
const DEFAULT_IMMEDIATE_TIMEOUT_MS = 3_000;
const DEFAULT_POLL_INTERVAL_MS = 5_000;
const DEFAULT_BATCH_SIZE = 10;
const DEFAULT_BACKLOG_ALERT_THRESHOLD = 20;
const DEFAULT_BACKLOG_AGE_ALERT_MS = 60_000;

export type PurgeAlert =
	| {
			type: "permanent_failure";
			correlationId: string;
			targetKind: ForumPurgeTargetKind;
			attempts: number;
			errorCode: string;
			httpStatus?: number | undefined;
	  }
	| {
			type: "backlog";
			pendingCount: number;
			oldestAgeMs: number;
	  };

interface ClaimedOutboxRow {
	id: string;
	targetKind: string;
	targetKey: string;
	attempts: number;
	createdAt: Date;
}

export interface ForumCachePurgeCoordinatorOptions {
	prisma: PrismaClient;
	logger?: Pick<FastifyBaseLogger, "info" | "warn" | "error"> | undefined;
	publicApiOrigin?: string | undefined;
	provider?: CachePurgeProvider | undefined;
	enqueueEnabled: boolean;
	deliveryEnabled: boolean;
	workerId?: string | undefined;
	leaseSeconds?: number | undefined;
	maxAttempts?: number | undefined;
	baseBackoffMs?: number | undefined;
	maxBackoffMs?: number | undefined;
	immediateTimeoutMs?: number | undefined;
	pollIntervalMs?: number | undefined;
	batchSize?: number | undefined;
	backlogAlertThreshold?: number | undefined;
	backlogAgeAlertMs?: number | undefined;
	onAlert?: ((alert: PurgeAlert) => void) | undefined;
}

/**
 * Enqueue one or more validated public cache purge events inside the caller's
 * Prisma transaction. Transaction rollback leaves zero rows in the outbox.
 * Never collapses a new write into an already in-flight purge row.
 */
export async function enqueueForumCachePurges(
	tx: Prisma.TransactionClient,
	targets: readonly ForumPurgeTarget[],
): Promise<string[]> {
	if (targets.length === 0) return [];
	const deduped = new Map<string, ForumPurgeTarget>();
	for (const raw of targets) {
		const target = forumPurgeTargetSchema.parse(raw);
		deduped.set(`${target.kind}:${target.key}`, target);
	}
	const rows = await tx.forumCachePurgeEvent.createManyAndReturn({
		data: [...deduped.values()].map((target) => ({
			targetKind: target.kind,
			targetKey: target.key,
		})),
		select: { id: true },
	});
	return rows.map((row) => row.id);
}

/**
 * Transactional outbox delivery coordinator and lifecycle-managed retry worker.
 * Uses PostgreSQL FOR UPDATE SKIP LOCKED with bounded leases and fenced updates
 * so immediate delivery and background workers never double-purge the same row.
 */
export class ForumCachePurgeCoordinator {
	private readonly prisma: PrismaClient;
	private readonly logger:
		| Pick<FastifyBaseLogger, "info" | "warn" | "error">
		| undefined;
	private readonly publicApiOrigin: string | undefined;
	private readonly provider: CachePurgeProvider | undefined;
	private readonly enqueueEnabled: boolean;
	private readonly deliveryEnabled: boolean;
	private readonly workerId: string;
	private readonly leaseSeconds: number;
	private readonly maxAttempts: number;
	private readonly baseBackoffMs: number;
	private readonly maxBackoffMs: number;
	private readonly immediateTimeoutMs: number;
	private readonly pollIntervalMs: number;
	private readonly batchSize: number;
	private readonly backlogAlertThreshold: number;
	private readonly backlogAgeAlertMs: number;
	private readonly onAlert: ((alert: PurgeAlert) => void) | undefined;

	private shutdownController = new AbortController();
	private timer: ReturnType<typeof setTimeout> | null = null;
	private activeTick: Promise<void> | null = null;
	private running = false;
	private stopped = false;

	constructor(options: ForumCachePurgeCoordinatorOptions) {
		this.prisma = options.prisma;
		this.logger = options.logger;
		this.publicApiOrigin = options.publicApiOrigin;
		this.provider = options.provider;
		this.enqueueEnabled = options.enqueueEnabled;
		this.deliveryEnabled = options.deliveryEnabled;
		this.workerId = options.workerId ?? `purge-${randomUUID().slice(0, 8)}`;
		this.leaseSeconds = options.leaseSeconds ?? DEFAULT_LEASE_SECONDS;
		this.maxAttempts = options.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
		this.baseBackoffMs = options.baseBackoffMs ?? DEFAULT_BASE_BACKOFF_MS;
		this.maxBackoffMs = options.maxBackoffMs ?? DEFAULT_MAX_BACKOFF_MS;
		this.immediateTimeoutMs =
			options.immediateTimeoutMs ?? DEFAULT_IMMEDIATE_TIMEOUT_MS;
		this.pollIntervalMs = options.pollIntervalMs ?? DEFAULT_POLL_INTERVAL_MS;
		this.batchSize = options.batchSize ?? DEFAULT_BATCH_SIZE;
		this.backlogAlertThreshold =
			options.backlogAlertThreshold ?? DEFAULT_BACKLOG_ALERT_THRESHOLD;
		this.backlogAgeAlertMs =
			options.backlogAgeAlertMs ?? DEFAULT_BACKLOG_AGE_ALERT_MS;
		this.onAlert = options.onAlert;
	}

	isEnqueueEnabled(): boolean {
		return this.enqueueEnabled;
	}

	isDeliveryEnabled(): boolean {
		return this.deliveryEnabled && Boolean(this.provider);
	}

	async enqueueInTransaction(
		tx: Prisma.TransactionClient,
		targets: readonly ForumPurgeTarget[],
	): Promise<string[]> {
		if (!this.enqueueEnabled || targets.length === 0) return [];
		return enqueueForumCachePurges(tx, targets);
	}

	/**
	 * Attempt bounded immediate delivery AFTER commit. Never runs inside the DB
	 * transaction and never throws: a purge failure preserves the committed write
	 * and signals pendingRefresh = true so the route sets X-Cache-Refresh: pending.
	 */
	async deliverAfterCommit(
		eventIds: readonly string[],
	): Promise<{ pendingRefresh: boolean }> {
		if (eventIds.length === 0) return { pendingRefresh: false };
		if (!this.isDeliveryEnabled() || this.stopped) {
			return { pendingRefresh: true };
		}

		let pendingRefresh = false;
		const timeoutSignal = AbortSignal.timeout(this.immediateTimeoutMs);
		const signal = AbortSignal.any([
			timeoutSignal,
			this.shutdownController.signal,
		]);

		for (const eventId of eventIds) {
			if (signal.aborted) {
				pendingRefresh = true;
				continue;
			}
			try {
				const claimed = await this.claimEventById(eventId);
				if (!claimed) {
					const existing = await this.prisma.forumCachePurgeEvent.findUnique({
						where: { id: eventId },
						select: { status: true },
					});
					if (existing?.status !== "succeeded") {
						pendingRefresh = true;
					}
					continue;
				}
				const outcome = await this.deliverClaimedEvent(claimed, signal);
				if (outcome !== "succeeded") {
					pendingRefresh = true;
				}
			} catch {
				pendingRefresh = true;
			}
		}

		return { pendingRefresh };
	}

	/** Claim and process one batch of due or lease-expired events. */
	async processDueOnce(limit = this.batchSize): Promise<{
		claimed: number;
		succeeded: number;
		retried: number;
		failed: number;
	}> {
		if (!this.isDeliveryEnabled() || this.stopped) {
			return { claimed: 0, succeeded: 0, retried: 0, failed: 0 };
		}

		const claimed = await this.claimDueBatch(limit);
		let succeeded = 0;
		let retried = 0;
		let failed = 0;

		for (const row of claimed) {
			if (this.stopped) break;
			const outcome = await this.deliverClaimedEvent(
				row,
				this.shutdownController.signal,
			);
			if (outcome === "succeeded") succeeded++;
			else if (outcome === "retried") retried++;
			else failed++;
		}

		await this.checkBacklogAlert();
		return { claimed: claimed.length, succeeded, retried, failed };
	}

	/** Start the background retry/recovery loop. Timers are .unref()'d. */
	startWorker(): void {
		if (this.running || this.stopped || !this.isDeliveryEnabled()) return;
		this.running = true;
		this.scheduleNextTick(0);
	}

	/** Stop scheduling, abort in-flight requests, and await any active tick. */
	async stop(): Promise<void> {
		this.stopped = true;
		this.running = false;
		if (this.timer) {
			clearTimeout(this.timer);
			this.timer = null;
		}
		this.shutdownController.abort();
		if (this.activeTick) {
			try {
				await this.activeTick;
			} catch {
				// Shutdown should not throw on aborted worker ticks.
			}
			this.activeTick = null;
		}
	}

	private scheduleNextTick(delayMs: number): void {
		if (!this.running || this.stopped) return;
		this.timer = setTimeout(() => {
			this.timer = null;
			if (!this.running || this.stopped) return;
			const tick = this.runWorkerTick();
			this.activeTick = tick;
			void tick.finally(() => {
				if (this.activeTick === tick) this.activeTick = null;
				this.scheduleNextTick(this.pollIntervalMs);
			});
		}, delayMs);
		this.timer.unref();
	}

	private async runWorkerTick(): Promise<void> {
		try {
			await this.processDueOnce(this.batchSize);
		} catch (err) {
			this.logger?.error(
				{
					event: "forum_cache_purge_worker_tick_error",
					errorName: err instanceof Error ? err.name : "unknown",
				},
				"forum cache purge worker tick failed",
			);
		}
	}

	private async claimEventById(
		eventId: string,
	): Promise<ClaimedOutboxRow | null> {
		const rows = await this.prisma.$queryRaw<ClaimedOutboxRow[]>`
			WITH target AS (
				SELECT id
				FROM forum_cache_purge_outbox
				WHERE id = ${eventId}::uuid
					AND (
						(status = 'pending' AND next_attempt_at <= now())
						OR (status = 'processing' AND leased_until <= now())
					)
				FOR UPDATE SKIP LOCKED
			)
			UPDATE forum_cache_purge_outbox o
			SET status = 'processing',
				attempts = o.attempts + 1,
				leased_until = now() + make_interval(secs => ${this.leaseSeconds}),
				lease_owner = ${this.workerId},
				updated_at = now()
			FROM target
			WHERE o.id = target.id
			RETURNING
				o.id,
				o.target_kind AS "targetKind",
				o.target_key AS "targetKey",
				o.attempts,
				o.created_at AS "createdAt"
		`;
		return rows[0] ?? null;
	}

	private async claimDueBatch(limit: number): Promise<ClaimedOutboxRow[]> {
		return this.prisma.$queryRaw<ClaimedOutboxRow[]>`
			WITH due AS (
				SELECT id
				FROM forum_cache_purge_outbox
				WHERE (status = 'pending' AND next_attempt_at <= now())
					OR (status = 'processing' AND leased_until <= now())
				ORDER BY next_attempt_at ASC, created_at ASC, id ASC
				LIMIT ${limit}
				FOR UPDATE SKIP LOCKED
			)
			UPDATE forum_cache_purge_outbox o
			SET status = 'processing',
				attempts = o.attempts + 1,
				leased_until = now() + make_interval(secs => ${this.leaseSeconds}),
				lease_owner = ${this.workerId},
				updated_at = now()
			FROM due
			WHERE o.id = due.id
			RETURNING
				o.id,
				o.target_kind AS "targetKind",
				o.target_key AS "targetKey",
				o.attempts,
				o.created_at AS "createdAt"
		`;
	}

	private computeBackoffMs(attempts: number, retryAfterMs?: number): number {
		const expDelay = Math.min(
			this.maxBackoffMs,
			this.baseBackoffMs * 2 ** Math.max(0, attempts - 1),
		);
		if (retryAfterMs !== undefined && Number.isFinite(retryAfterMs)) {
			return Math.min(this.maxBackoffMs, Math.max(expDelay, retryAfterMs));
		}
		return expDelay;
	}

	private async deliverClaimedEvent(
		row: ClaimedOutboxRow,
		signal?: AbortSignal,
	): Promise<"succeeded" | "retried" | "failed"> {
		const parsedKind = forumPurgeTargetKindSchema.safeParse(row.targetKind);
		if (!parsedKind.success) {
			await this.markFailed(row, "invalid_target_kind");
			return "failed";
		}
		const targetKind = parsedKind.data;

		let result: CachePurgeResult;
		if (!this.provider || !this.publicApiOrigin) {
			result = {
				ok: false,
				retryable: false,
				errorCode: "missing_credentials",
			};
		} else {
			let url: string;
			try {
				url = buildForumPurgeUrl(this.publicApiOrigin, {
					kind: targetKind,
					key: row.targetKey,
				});
			} catch {
				result = {
					ok: false,
					retryable: false,
					errorCode: "invalid_target",
				};
				await this.markFailed(row, result.errorCode);
				this.emitAlert({
					type: "permanent_failure",
					correlationId: row.id,
					targetKind,
					attempts: row.attempts,
					errorCode: result.errorCode,
				});
				return "failed";
			}

			try {
				result = await this.provider.purgeUrl({
					correlationId: row.id,
					targetKind,
					targetKey: row.targetKey,
					url,
					attempt: row.attempts,
					signal,
				});
			} catch {
				result = {
					ok: false,
					retryable: true,
					errorCode: "provider_exception",
				};
			}
		}

		if (result.ok) {
			await this.markSucceeded(row, result.httpStatus);
			this.logger?.info(
				{
					event: "forum_cache_purge_result",
					correlationId: row.id,
					targetKind,
					attempt: row.attempts,
					httpStatus: result.httpStatus,
					result: "succeeded",
				},
				"forum cache purge succeeded",
			);
			return "succeeded";
		}

		const shouldRetry = result.retryable && row.attempts < this.maxAttempts;
		if (shouldRetry) {
			const delayMs = this.computeBackoffMs(row.attempts, result.retryAfterMs);
			await this.markRetry(
				row,
				delayMs,
				result.errorCode,
				result.httpStatus ?? null,
			);
			this.logger?.warn(
				{
					event: "forum_cache_purge_result",
					correlationId: row.id,
					targetKind,
					attempt: row.attempts,
					httpStatus: result.httpStatus,
					errorCode: result.errorCode,
					retryDelayMs: delayMs,
					result: "retry_scheduled",
				},
				"forum cache purge failed; scheduled retry",
			);
			return "retried";
		}

		await this.markFailed(row, result.errorCode, result.httpStatus ?? null);
		this.logger?.error(
			{
				event: "forum_cache_purge_result",
				alert: "permanent_purge_failure",
				correlationId: row.id,
				targetKind,
				attempt: row.attempts,
				httpStatus: result.httpStatus,
				errorCode: result.errorCode,
				result: "failed",
			},
			"forum cache purge permanently failed; operational escalation required",
		);
		this.emitAlert({
			type: "permanent_failure",
			correlationId: row.id,
			targetKind,
			attempts: row.attempts,
			errorCode: result.errorCode,
			httpStatus: result.httpStatus,
		});
		return "failed";
	}

	private async markSucceeded(
		row: ClaimedOutboxRow,
		httpStatus: number,
	): Promise<void> {
		await this.prisma.forumCachePurgeEvent.updateMany({
			where: {
				id: row.id,
				status: "processing",
				leaseOwner: this.workerId,
				attempts: row.attempts,
			},
			data: {
				status: "succeeded",
				completedAt: new Date(),
				leasedUntil: null,
				leaseOwner: null,
				lastHttpStatus: httpStatus,
				lastErrorCode: null,
			},
		});
	}

	private async markRetry(
		row: ClaimedOutboxRow,
		delayMs: number,
		errorCode: string,
		httpStatus: number | null,
	): Promise<void> {
		const nextAttemptAt = new Date(Date.now() + delayMs);
		await this.prisma.forumCachePurgeEvent.updateMany({
			where: {
				id: row.id,
				status: "processing",
				leaseOwner: this.workerId,
				attempts: row.attempts,
			},
			data: {
				status: "pending",
				nextAttemptAt,
				leasedUntil: null,
				leaseOwner: null,
				lastHttpStatus: httpStatus,
				lastErrorCode: errorCode,
			},
		});
	}

	private async markFailed(
		row: ClaimedOutboxRow,
		errorCode: string,
		httpStatus: number | null = null,
	): Promise<void> {
		await this.prisma.forumCachePurgeEvent.updateMany({
			where: {
				id: row.id,
				status: "processing",
				leaseOwner: this.workerId,
				attempts: row.attempts,
			},
			data: {
				status: "failed",
				leasedUntil: null,
				leaseOwner: null,
				lastHttpStatus: httpStatus,
				lastErrorCode: errorCode,
			},
		});
	}

	private async checkBacklogAlert(): Promise<void> {
		const stats = await this.prisma.$queryRaw<
			{ pendingCount: number; oldestCreatedAt: Date | null }[]
		>`
			SELECT
				COUNT(*)::int AS "pendingCount",
				MIN(created_at) AS "oldestCreatedAt"
			FROM forum_cache_purge_outbox
			WHERE status = 'pending'
		`;
		const row = stats[0];
		if (!row || row.pendingCount === 0) return;
		const oldestAgeMs = row.oldestCreatedAt
			? Math.max(0, Date.now() - row.oldestCreatedAt.getTime())
			: 0;
		if (
			row.pendingCount >= this.backlogAlertThreshold ||
			oldestAgeMs >= this.backlogAgeAlertMs
		) {
			this.logger?.error(
				{
					event: "forum_cache_purge_backlog_alert",
					alert: "purge_backlog",
					pendingCount: row.pendingCount,
					oldestAgeMs,
				},
				"forum cache purge outbox backlog exceeded threshold",
			);
			this.emitAlert({
				type: "backlog",
				pendingCount: row.pendingCount,
				oldestAgeMs,
			});
		}
	}

	private emitAlert(alert: PurgeAlert): void {
		try {
			this.onAlert?.(alert);
		} catch {
			// Never let an alert listener break worker execution.
		}
	}
}
