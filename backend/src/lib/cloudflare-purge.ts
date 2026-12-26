import { z } from "zod";
import { localeSchema, slugSchema, uuidSchema } from "../contracts/common.js";

type Locale = z.infer<typeof localeSchema>;

const CLOUDFLARE_API_BASE = "https://api.cloudflare.com/client/v4";
const DEFAULT_PURGE_TIMEOUT_MS = 5_000;
const MIN_RETRY_AFTER_MS = 1_000;
const MAX_RETRY_AFTER_MS = 300_000;
export const CLOUDFLARE_MAX_FILES_PER_PURGE = 30;

export const forumPurgeTargetKindSchema = z.enum([
	"university_questions",
	"question_replies",
]);
export type ForumPurgeTargetKind = z.infer<typeof forumPurgeTargetKindSchema>;

export const forumPurgeTargetSchema = z.discriminatedUnion("kind", [
	z.object({
		kind: z.literal("university_questions"),
		key: slugSchema,
	}),
	z.object({
		kind: z.literal("question_replies"),
		key: uuidSchema,
	}),
]);
export type ForumPurgeTarget = z.infer<typeof forumPurgeTargetSchema>;

const cloudflareZoneIdSchema = z
	.string()
	.trim()
	.regex(/^[a-f0-9]{32}$/i);

const cloudflarePurgeTokenSchema = z
	.string()
	.trim()
	.min(16)
	.refine((value) => !/\s/.test(value));

const cloudflareApiEnvelopeSchema = z.object({
	success: z.boolean(),
	errors: z
		.array(
			z.object({
				code: z.number().optional(),
			}),
		)
		.optional(),
});

export interface CachePurgeRequest {
	correlationId: string;
	targetKind: ForumPurgeTargetKind;
	targetKey: string;
	url: string;
	attempt: number;
	signal?: AbortSignal | undefined;
}

export type CachePurgeResult =
	| { ok: true; httpStatus: number }
	| {
			ok: false;
			retryable: boolean;
			errorCode: string;
			httpStatus?: number | undefined;
			retryAfterMs?: number | undefined;
	  };

export interface CachePurgeProvider {
	purgeUrl(request: CachePurgeRequest): Promise<CachePurgeResult>;
	purgeCanonicalUrls?(
		urls: readonly string[],
		signal?: AbortSignal,
	): Promise<CachePurgeResult>;
}

/** Validate a deployment-configured HTTPS origin with no credentials, path, query, or fragment. */
export function parseTrustedHttpsOrigin(raw: string): string {
	const trimmed = raw.trim();
	const url = new URL(trimmed);
	if (
		url.protocol !== "https:" ||
		url.username ||
		url.password ||
		url.pathname !== "/" ||
		url.search ||
		url.hash
	) {
		throw new Error(
			"PUBLIC_API_ORIGIN must be an absolute HTTPS origin without credentials, path, query, or fragment",
		);
	}
	return url.origin;
}

/** Fixed canonical path builder for F(slug). */
export function buildForumQuestionsPublicPath(slug: string): string {
	const canonicalSlug = slugSchema.parse(slug);
	return `/api/forum/public/universities/${canonicalSlug}/questions`;
}

/** Fixed canonical path builder for R(questionId). */
export function buildForumRepliesPublicPath(questionId: string): string {
	const canonicalId = uuidSchema.parse(questionId);
	return `/api/forum/public/questions/${canonicalId}/replies`;
}

/** Fixed canonical path builder for D(locale) (operational catalog purge). */
export function buildCatalogDirectoryPublicPath(locale: Locale): string {
	const canonicalLocale = localeSchema.parse(locale);
	return `/api/catalog/university-directory?locale=${canonicalLocale}`;
}

/** Fixed canonical path builder for T(slug, locale) (operational catalog purge). */
export function buildCatalogUniversityPublicPath(
	slug: string,
	locale: Locale,
): string {
	const canonicalSlug = slugSchema.parse(slug);
	const canonicalLocale = localeSchema.parse(locale);
	return `/api/catalog/universities/${canonicalSlug}?locale=${canonicalLocale}`;
}

export type CanonicalPublicTarget =
	| { kind: "catalog_directory"; locale: Locale }
	| { kind: "catalog_university"; slug: string; locale: Locale }
	| { kind: "forum_questions"; slug: string }
	| { kind: "forum_replies"; questionId: string };

/** Build one exact canonical public path for catalog or forum resources. */
export function buildCanonicalPublicPath(
	target: CanonicalPublicTarget,
): string {
	switch (target.kind) {
		case "catalog_directory":
			return buildCatalogDirectoryPublicPath(target.locale);
		case "catalog_university":
			return buildCatalogUniversityPublicPath(target.slug, target.locale);
		case "forum_questions":
			return buildForumQuestionsPublicPath(target.slug);
		case "forum_replies":
			return buildForumRepliesPublicPath(target.questionId);
	}
}

/** Build one exact canonical HTTPS purge URL from a validated target. */
export function buildCanonicalPublicPurgeUrl(
	publicApiOrigin: string,
	target: CanonicalPublicTarget,
): string {
	const origin = parseTrustedHttpsOrigin(publicApiOrigin);
	const relativePath = buildCanonicalPublicPath(target);
	const resolved = new URL(relativePath, origin);
	if (
		resolved.origin !== origin ||
		`${resolved.pathname}${resolved.search}` !== relativePath ||
		resolved.hash !== ""
	) {
		throw new Error("Resolved purge URL failed canonical verification");
	}
	return resolved.toString();
}

/**
 * Build one exact public HTTPS URL from the configured origin and validated
 * canonical forum target. Rejects arbitrary hosts, paths, queries, or fragments.
 */
export function buildForumPurgeUrl(
	publicApiOrigin: string,
	target: ForumPurgeTarget,
): string {
	const origin = parseTrustedHttpsOrigin(publicApiOrigin);
	const parsedTarget = forumPurgeTargetSchema.parse(target);
	const pathname =
		parsedTarget.kind === "university_questions"
			? buildForumQuestionsPublicPath(parsedTarget.key)
			: buildForumRepliesPublicPath(parsedTarget.key);
	const resolved = new URL(pathname, origin);
	if (
		resolved.origin !== origin ||
		resolved.pathname !== pathname ||
		resolved.search !== "" ||
		resolved.hash !== ""
	) {
		throw new Error("Resolved purge URL failed canonical verification");
	}
	return resolved.toString();
}

function parseRetryAfterMs(headerValue: string | null): number | undefined {
	if (!headerValue) return undefined;
	const trimmed = headerValue.trim();
	if (/^\d+$/.test(trimmed)) {
		const seconds = Number.parseInt(trimmed, 10);
		if (Number.isFinite(seconds)) {
			return Math.min(
				MAX_RETRY_AFTER_MS,
				Math.max(MIN_RETRY_AFTER_MS, seconds * 1_000),
			);
		}
	}
	const dateMs = Date.parse(trimmed);
	if (Number.isFinite(dateMs)) {
		const delta = dateMs - Date.now();
		if (delta > 0) {
			return Math.min(MAX_RETRY_AFTER_MS, Math.max(MIN_RETRY_AFTER_MS, delta));
		}
	}
	return undefined;
}

export interface CloudflarePurgeConfig {
	publicApiOrigin?: string | undefined;
	zoneId?: string | undefined;
	apiToken?: string | undefined;
	timeoutMs?: number | undefined;
	fetchFn?: typeof fetch | undefined;
}

/**
 * Cloudflare single-file cache purge client.
 * Always sends POST /zones/{zone_id}/purge_cache with {"files":[<one exact URL>]}.
 * Never uses purge_everything, prefixes, tags, hosts, or wildcard purges.
 */
export class CloudflareCachePurgeProvider implements CachePurgeProvider {
	private readonly timeoutMs: number;
	private readonly fetchFn: typeof fetch;

	constructor(private readonly config: CloudflarePurgeConfig) {
		this.timeoutMs = config.timeoutMs ?? DEFAULT_PURGE_TIMEOUT_MS;
		this.fetchFn = config.fetchFn ?? fetch;
	}

	async purgeUrl(request: CachePurgeRequest): Promise<CachePurgeResult> {
		const zoneParsed = cloudflareZoneIdSchema.safeParse(this.config.zoneId);
		const tokenParsed = cloudflarePurgeTokenSchema.safeParse(
			this.config.apiToken,
		);
		if (
			!this.config.publicApiOrigin ||
			!zoneParsed.success ||
			!tokenParsed.success
		) {
			return {
				ok: false,
				retryable: false,
				errorCode: "missing_credentials",
			};
		}

		let expectedUrl: string;
		try {
			expectedUrl = buildForumPurgeUrl(this.config.publicApiOrigin, {
				kind: request.targetKind,
				key: request.targetKey,
			});
		} catch {
			return {
				ok: false,
				retryable: false,
				errorCode: "invalid_target",
			};
		}

		if (request.url !== expectedUrl) {
			return {
				ok: false,
				retryable: false,
				errorCode: "url_mismatch",
			};
		}

		return this.sendSingleFilePurge(
			zoneParsed.data,
			tokenParsed.data,
			[expectedUrl],
			request.signal,
		);
	}

	/**
	 * Purge up to CLOUDFLARE_MAX_FILES_PER_PURGE exact canonical URLs in one
	 * Cloudflare single-file purge call. Rejects non-matching origins or empty lists.
	 */
	async purgeCanonicalUrls(
		urls: readonly string[],
		signal?: AbortSignal,
	): Promise<CachePurgeResult> {
		const zoneParsed = cloudflareZoneIdSchema.safeParse(this.config.zoneId);
		const tokenParsed = cloudflarePurgeTokenSchema.safeParse(
			this.config.apiToken,
		);
		if (
			!this.config.publicApiOrigin ||
			!zoneParsed.success ||
			!tokenParsed.success
		) {
			return {
				ok: false,
				retryable: false,
				errorCode: "missing_credentials",
			};
		}
		if (urls.length === 0 || urls.length > CLOUDFLARE_MAX_FILES_PER_PURGE) {
			return {
				ok: false,
				retryable: false,
				errorCode: "invalid_target",
			};
		}
		let trustedOrigin: string;
		try {
			trustedOrigin = parseTrustedHttpsOrigin(this.config.publicApiOrigin);
		} catch {
			return {
				ok: false,
				retryable: false,
				errorCode: "invalid_target",
			};
		}
		for (const raw of urls) {
			try {
				const parsed = new URL(raw);
				if (parsed.origin !== trustedOrigin || parsed.hash !== "") {
					return { ok: false, retryable: false, errorCode: "url_mismatch" };
				}
			} catch {
				return { ok: false, retryable: false, errorCode: "invalid_target" };
			}
		}
		return this.sendSingleFilePurge(
			zoneParsed.data,
			tokenParsed.data,
			urls,
			signal,
		);
	}

	private async sendSingleFilePurge(
		zoneId: string,
		apiToken: string,
		files: readonly string[],
		parentSignal?: AbortSignal,
	): Promise<CachePurgeResult> {
		const endpoint = `${CLOUDFLARE_API_BASE}/zones/${zoneId}/purge_cache`;
		const timeoutSignal = AbortSignal.timeout(this.timeoutMs);
		const signal = parentSignal
			? AbortSignal.any([timeoutSignal, parentSignal])
			: timeoutSignal;

		let response: Response;
		try {
			response = await this.fetchFn(endpoint, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${apiToken}`,
					"Content-Type": "application/json",
					Accept: "application/json",
				},
				body: JSON.stringify({ files: [...files] }),
				signal,
			});
		} catch (err) {
			const name = err instanceof Error ? err.name : "";
			if (name === "TimeoutError" || name === "AbortError") {
				return {
					ok: false,
					retryable: true,
					errorCode: "timeout",
				};
			}
			return {
				ok: false,
				retryable: true,
				errorCode: "network_error",
			};
		}

		const httpStatus = response.status;
		if (httpStatus === 429) {
			return {
				ok: false,
				retryable: true,
				httpStatus,
				errorCode: "http_429",
				retryAfterMs: parseRetryAfterMs(response.headers.get("retry-after")),
			};
		}
		if (httpStatus === 408 || httpStatus >= 500) {
			return {
				ok: false,
				retryable: true,
				httpStatus,
				errorCode: httpStatus === 408 ? "http_408" : "http_5xx",
			};
		}
		if (httpStatus === 401 || httpStatus === 403) {
			return {
				ok: false,
				retryable: false,
				httpStatus,
				errorCode: "http_auth_error",
			};
		}
		if (httpStatus < 200 || httpStatus >= 300) {
			return {
				ok: false,
				retryable: false,
				httpStatus,
				errorCode: "http_4xx",
			};
		}

		let parsedJson: unknown;
		try {
			parsedJson = await response.json();
		} catch {
			return {
				ok: false,
				retryable: true,
				httpStatus,
				errorCode: "cf_invalid_json",
			};
		}

		const envelope = cloudflareApiEnvelopeSchema.safeParse(parsedJson);
		if (!envelope.success || !envelope.data.success) {
			return {
				ok: false,
				retryable: true,
				httpStatus,
				errorCode: "cf_api_error",
			};
		}

		return { ok: true, httpStatus };
	}
}
