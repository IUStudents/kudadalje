import { createHash, randomBytes } from "node:crypto";
import type {
	BookmarkKeysResponse,
	BookmarkTarget,
	ChangePasswordBody,
	DashboardBookmarksQuery,
	DashboardQuery,
	SettingsAccountPatchBody,
	SettingsNotificationsPatchBody,
	SettingsProfilePatchBody,
	UpdateProfileBody,
} from "../../contracts/users.js";
import type {
	PrismaClient,
	QuizResult,
	User,
} from "../../generated/prisma/client.js";
import {
	BadRequestError,
	ConflictError,
	InternalError,
	NotFoundError,
	UnauthorizedError,
} from "../../lib/errors.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { toAppError } from "../../lib/prisma-errors.js";
import type { SessionData } from "../../lib/session-store.js";

const MAX_SETTINGS_SESSIONS = 50;
const MAX_LOGIN_EVENTS = 30;

const defaultNotificationSettings = {
	enabled: true,
	logins: true,
	updates: true,
	marketing: false,
	mentions: true,
	universities: true,
	quiet: false,
	from: "22:00",
	until: "08:00",
} as const;

export interface SettingsSessionReader {
	list(userId: string, limit?: number): Promise<SessionData[]>;
	revokeById?(userId: string, sessionId: string): Promise<boolean>;
	revokeAllForUser?(userId: string): Promise<number>;
	revokeAllExcept?(userId: string, keepSessionId: string): Promise<number>;
}

export interface AccountSettingsWriteResult {
	settings: AccountSettingsRecord;
	emailChangeToken: string | null;
}

export interface EmailChangeVerificationResult {
	verified: true;
	email: string;
}

export interface SettingsExportRecord {
	profile: {
		username: string;
		email: string;
		firstName: string;
		lastName: string;
		displayName: string;
		bio: string | null;
		job: string | null;
		workplace: string | null;
		locale: string;
		timeZone: string | null;
		createdAt: Date;
	};
	links: Array<{ position: number; serviceKey: string; href: string }>;
	notifications: NotificationSettingsRecord | null;
	quizResults: Array<{
		id: string;
		hollandCode: string;
		quizVersion: number;
		createdAt: Date;
	}>;
	posts: Array<{
		id: string;
		title: string;
		body: string;
		status: string;
		createdAt: Date;
	}>;
	replies: Array<{
		id: string;
		questionId: string;
		body: string;
		status: string;
		createdAt: Date;
	}>;
	bookmarks: Array<{
		type: "university" | "faculty" | "program";
		id: string;
		createdAt: Date;
	}>;
	loginEvents: Array<{
		eventType: string;
		createdAt: Date;
		browser: string | null;
		os: string | null;
		deviceType: string | null;
		countryCode: string | null;
		city: string | null;
	}>;
}

export interface ProfileSettingsRecord {
	username: string;
	role: string;
	firstName: string;
	lastName: string;
	avatarUrl: string | null;
	bio: string | null;
	job: string | null;
	workplace: string | null;
	prefix: string | null;
	title: string | null;
	locale: string;
	timeZone: string | null;
	links: Array<{ position: number; serviceKey: string; href: string }>;
	linkServices: Array<{ key: string; name: string }>;
}

export interface AccountSettingsRecord {
	email: string;
	emailVerified: boolean;
	pendingEmail: string | null;
	visibility: string;
	status: string;
	isDeactivated: boolean;
	deactivatedAt: Date | null;
	hasPassword: boolean;
	createdAt: Date;
}

export interface NotificationSettingsRecord {
	enabled: boolean;
	logins: boolean;
	updates: boolean;
	marketing: boolean;
	mentions: boolean;
	universities: boolean;
	quiet: boolean;
	from: string;
	until: string;
	effectiveTimeZone: string;
}

export interface SecuritySettingsRecord {
	sessions: Array<{
		id: string;
		device: string;
		location: string | null;
		lastActivityAt: Date;
		createdAt: Date;
		current: boolean;
	}>;
	recentLoginEvents: Array<{
		eventAt: Date;
		device: string | null;
		location: string | null;
		eventType: "login_success" | "login_failure" | "register";
		success: boolean;
	}>;
	twoFactor: { available: false; status: "unavailable"; enabled: false };
	canRevokeAll: boolean;
}

/** The only place that touches Prisma for the users module. */
export class UsersRepository {
	constructor(
		private prisma: PrismaClient,
		private sessions?: SettingsSessionReader,
	) {}

	async findSettingsExportData(
		userId: string,
	): Promise<SettingsExportRecord | null> {
		try {
			return await this.prisma.$transaction(async (tx) => {
				const user = await tx.user.findUnique({
					where: { id: userId },
					select: {
						username: true,
						email: true,
						firstName: true,
						lastName: true,
						displayName: true,
						bio: true,
						job: true,
						employer: true,
						locale: true,
						timeZone: true,
						createdAt: true,
					},
				});
				if (!user) return null;
				const [
					links,
					notifications,
					quizResults,
					posts,
					replies,
					universityBookmarks,
					facultyBookmarks,
					programBookmarks,
					loginEvents,
				] = await Promise.all([
					tx.userProfileLink.findMany({
						where: { userId, service: { isActive: true } },
						orderBy: [{ position: "asc" }, { serviceKey: "asc" }],
						select: { position: true, serviceKey: true, href: true },
					}),
					tx.userNotificationSettings.findUnique({
						where: { userId },
						select: {
							enabled: true,
							logins: true,
							updates: true,
							marketing: true,
							mentions: true,
							universities: true,
							quiet: true,
							from: true,
							until: true,
						},
					}),
					tx.quizResult.findMany({
						where: { userId },
						orderBy: [{ createdAt: "desc" }, { id: "desc" }],
						take: 100,
						select: {
							id: true,
							hollandCode: true,
							quizVersion: true,
							createdAt: true,
						},
					}),
					tx.question.findMany({
						where: { authorId: userId },
						orderBy: [{ createdAt: "desc" }, { id: "desc" }],
						take: 100,
						select: {
							id: true,
							title: true,
							body: true,
							status: true,
							createdAt: true,
						},
					}),
					tx.reply.findMany({
						where: { authorId: userId },
						orderBy: [{ createdAt: "desc" }, { id: "desc" }],
						take: 100,
						select: {
							id: true,
							questionId: true,
							body: true,
							status: true,
							createdAt: true,
						},
					}),
					tx.universityBookmark.findMany({
						where: { userId },
						orderBy: [{ createdAt: "desc" }, { universityId: "desc" }],
						take: 100,
						select: { universityId: true, createdAt: true },
					}),
					tx.facultyBookmark.findMany({
						where: { userId },
						orderBy: [{ createdAt: "desc" }, { facultyId: "desc" }],
						take: 100,
						select: { facultyId: true, createdAt: true },
					}),
					tx.programBookmark.findMany({
						where: { userId },
						orderBy: [{ createdAt: "desc" }, { programId: "desc" }],
						take: 100,
						select: { programId: true, createdAt: true },
					}),
					tx.loginEvent.findMany({
						where: {
							userId,
							eventType: { in: ["login_success", "register"] },
						},
						orderBy: [{ createdAt: "desc" }, { id: "desc" }],
						take: 100,
						select: {
							eventType: true,
							createdAt: true,
							browser: true,
							os: true,
							deviceType: true,
							countryCode: true,
							city: true,
						},
					}),
				]);
				return {
					profile: {
						username: user.username,
						email: user.email,
						firstName: user.firstName,
						lastName: user.lastName,
						displayName: user.displayName,
						bio: user.bio,
						job: user.job,
						workplace: user.employer,
						locale: user.locale,
						timeZone: user.timeZone,
						createdAt: user.createdAt,
					},
					links,
					notifications: notifications
						? { ...notifications, effectiveTimeZone: user.timeZone ?? "UTC" }
						: null,
					quizResults,
					posts,
					replies,
					bookmarks: [
						...universityBookmarks.map((bookmark) => ({
							type: "university" as const,
							id: bookmark.universityId,
							createdAt: bookmark.createdAt,
						})),
						...facultyBookmarks.map((bookmark) => ({
							type: "faculty" as const,
							id: bookmark.facultyId,
							createdAt: bookmark.createdAt,
						})),
						...programBookmarks.map((bookmark) => ({
							type: "program" as const,
							id: bookmark.programId,
							createdAt: bookmark.createdAt,
						})),
					],
					loginEvents,
				};
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
	}

	async updateProfileSettings(
		userId: string,
		body: SettingsProfilePatchBody,
	): Promise<ProfileSettingsRecord | null> {
		if (body.links !== undefined && body.links.length > 3) {
			throw new BadRequestError(
				"A maximum of three profile links is allowed",
				"too_many_profile_links",
			);
		}
		try {
			await this.prisma.$transaction(async (tx) => {
				const current = await tx.user.findUnique({
					where: { id: userId },
					select: { firstName: true, lastName: true },
				});
				if (!current) throw new NotFoundError("Settings owner not found");

				const firstName = body.firstName?.trim() ?? current.firstName;
				const lastName = body.lastName?.trim() ?? current.lastName;
				const data = {
					...(body.firstName !== undefined && { firstName }),
					...(body.lastName !== undefined && { lastName }),
					...((body.firstName !== undefined || body.lastName !== undefined) && {
						displayName: `${firstName} ${lastName}`,
					}),
					...(body.avatarUrl !== undefined && {
						avatarUrl:
							typeof body.avatarUrl === "string"
								? body.avatarUrl.trim() || null
								: null,
					}),
					...(body.bio !== undefined && {
						bio: typeof body.bio === "string" ? body.bio.trim() || null : null,
					}),
					...(body.job !== undefined && {
						job: typeof body.job === "string" ? body.job.trim() || null : null,
					}),
					...(body.workplace !== undefined && {
						employer:
							typeof body.workplace === "string"
								? body.workplace.trim() || null
								: null,
					}),
					...(body.prefix !== undefined && { namePrefix: body.prefix }),
					...(body.title !== undefined && {
						professionalTitle:
							typeof body.title === "string" ? body.title.trim() || null : null,
					}),
					...(body.locale !== undefined && { locale: body.locale }),
					...(body.timeZone !== undefined && { timeZone: body.timeZone }),
				};

				if (Object.keys(data).length > 0) {
					await tx.user.update({ where: { id: userId }, data });
				}

				if (body.links !== undefined) {
					const serviceKeys = [
						...new Set(body.links.map((link) => link.serviceKey)),
					];
					const services = serviceKeys.length
						? await tx.userProfileLinkService.findMany({
								where: { key: { in: serviceKeys }, isActive: true },
								select: { key: true },
							})
						: [];
					if (services.length !== serviceKeys.length) {
						throw new BadRequestError(
							"One or more profile link services are unavailable",
							"invalid_profile_link_service",
						);
					}
					await tx.userProfileLink.deleteMany({ where: { userId } });
					if (body.links.length > 0) {
						await tx.userProfileLink.createMany({
							data: body.links.map((link, position) => ({
								userId,
								position,
								serviceKey: link.serviceKey,
								href: link.href.trim(),
							})),
						});
					}
				}

				await tx.auditLog.create({
					data: {
						actorId: userId,
						entityId: userId,
						entityType: "user",
						action: "settings.profile_updated",
						changes: {
							fields: Object.keys(data),
							linksReplaced: body.links !== undefined,
						},
					},
				});
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
		return this.findProfileSettings(userId);
	}

	async updateAccountSettings(
		userId: string,
		body: SettingsAccountPatchBody,
		now = new Date(),
	): Promise<AccountSettingsWriteResult | null> {
		let emailChangeToken: string | null = null;
		try {
			await this.prisma.$transaction(async (tx) => {
				const current = await tx.user.findUnique({
					where: { id: userId },
					select: { email: true, pendingEmail: true },
				});
				if (!current) throw new NotFoundError("Settings owner not found");

				if (body.visibility !== undefined) {
					await tx.user.update({
						where: { id: userId },
						data: { profileVisibility: body.visibility },
					});
				}

				if (body.requestedEmail !== undefined) {
					const requestedEmail = body.requestedEmail;
					if (requestedEmail === null || requestedEmail === current.email) {
						await tx.emailChangeToken.updateMany({
							where: {
								userId,
								consumedAt: null,
								invalidatedAt: null,
							},
							data: { invalidatedAt: now },
						});
						if (current.pendingEmail !== null) {
							await tx.user.update({
								where: { id: userId },
								data: { pendingEmail: null },
							});
						}
					} else if (requestedEmail !== current.pendingEmail) {
						const existing = await tx.user.findUnique({
							where: { email: requestedEmail },
							select: { id: true },
						});
						if (existing && existing.id !== userId) {
							throw new ConflictError("Email is already in use", {
								code: "email_in_use",
								field: "requestedEmail",
							});
						}
						emailChangeToken = randomBytes(32).toString("base64url");
						const tokenHash = createHash("sha256")
							.update(emailChangeToken)
							.digest("hex");
						await tx.emailChangeToken.updateMany({
							where: {
								userId,
								consumedAt: null,
								invalidatedAt: null,
							},
							data: { invalidatedAt: now },
						});
						await tx.user.update({
							where: { id: userId },
							data: { pendingEmail: requestedEmail },
						});
						await tx.emailChangeToken.create({
							data: {
								userId,
								email: requestedEmail,
								tokenHash,
								expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
							},
						});
					}
				}

				await tx.auditLog.create({
					data: {
						actorId: userId,
						entityId: userId,
						entityType: "user",
						action: "settings.account_updated",
						changes: {
							visibilityChanged: body.visibility !== undefined,
							emailChangeRequested: body.requestedEmail !== undefined,
						},
					},
				});
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
		const settings = await this.findAccountSettings(userId);
		if (!settings) return null;
		return { settings, emailChangeToken };
	}

	async verifyEmailChange(
		rawToken: string,
		now = new Date(),
	): Promise<EmailChangeVerificationResult> {
		if (!/^[A-Za-z0-9_-]{43}$/.test(rawToken)) {
			throw new BadRequestError(
				"Email verification link is invalid or expired",
				"email_change_token_invalid_or_expired",
			);
		}
		const tokenHash = createHash("sha256").update(rawToken).digest("hex");
		try {
			return await this.prisma.$transaction(async (tx) => {
				const claimed = await tx.emailChangeToken.updateMany({
					where: {
						tokenHash,
						consumedAt: null,
						invalidatedAt: null,
						expiresAt: { gt: now },
					},
					data: { consumedAt: now },
				});
				if (claimed.count !== 1) {
					throw new BadRequestError(
						"Email verification link is invalid or expired",
						"email_change_token_invalid_or_expired",
					);
				}
				const token = await tx.emailChangeToken.findUnique({
					where: { tokenHash },
					select: { userId: true, email: true },
				});
				if (!token) throw new NotFoundError("Email change owner not found");
				const changed = await tx.user.updateMany({
					where: { id: token.userId },
					data: {
						email: token.email,
						pendingEmail: null,
						emailVerified: true,
					},
				});
				if (changed.count !== 1) {
					throw new NotFoundError("Email change owner not found");
				}
				await tx.emailChangeToken.updateMany({
					where: {
						userId: token.userId,
						consumedAt: null,
						invalidatedAt: null,
					},
					data: { invalidatedAt: now },
				});
				await tx.auditLog.create({
					data: {
						actorId: token.userId,
						entityId: token.userId,
						entityType: "user",
						action: "settings.email_verified",
						changes: { email: token.email },
					},
				});
				return { verified: true, email: token.email };
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
	}

	async updateNotificationSettings(
		userId: string,
		body: SettingsNotificationsPatchBody,
	): Promise<NotificationSettingsRecord | null> {
		try {
			await this.prisma.$transaction(async (tx) => {
				const owner = await tx.user.findUnique({
					where: { id: userId },
					select: { id: true },
				});
				if (!owner) throw new NotFoundError("Settings owner not found");
				const existing = await tx.userNotificationSettings.findUnique({
					where: { userId },
					select: {
						enabled: true,
						logins: true,
						updates: true,
						marketing: true,
						mentions: true,
						universities: true,
						quiet: true,
						from: true,
						until: true,
					},
				});
				const base = existing ?? defaultNotificationSettings;
				const next = {
					enabled: body.enabled ?? base.enabled,
					logins: body.logins ?? base.logins,
					updates: body.updates ?? base.updates,
					marketing: body.marketing ?? base.marketing,
					mentions: body.mentions ?? base.mentions,
					universities: body.universities ?? base.universities,
					quiet: body.quiet ?? base.quiet,
					from: body.from ?? base.from,
					until: body.until ?? base.until,
				};
				if (next.quiet && next.from === next.until) {
					throw new BadRequestError(
						"Quiet-hour start and end must differ when quiet hours are enabled",
						"invalid_quiet_hours",
					);
				}
				const update = {
					...(body.enabled !== undefined && { enabled: body.enabled }),
					...(body.logins !== undefined && { logins: body.logins }),
					...(body.updates !== undefined && { updates: body.updates }),
					...(body.marketing !== undefined && { marketing: body.marketing }),
					...(body.mentions !== undefined && { mentions: body.mentions }),
					...(body.universities !== undefined && {
						universities: body.universities,
					}),
					...(body.quiet !== undefined && { quiet: body.quiet }),
					...(body.from !== undefined && { from: body.from }),
					...(body.until !== undefined && { until: body.until }),
				};
				await tx.userNotificationSettings.upsert({
					where: { userId },
					update,
					create: {
						userId,
						enabled: next.enabled,
						logins: next.logins,
						updates: next.updates,
						marketing: next.marketing,
						mentions: next.mentions,
						universities: next.universities,
						quiet: next.quiet,
						from: next.from,
						until: next.until,
					},
				});
				await tx.auditLog.create({
					data: {
						actorId: userId,
						entityId: userId,
						entityType: "user",
						action: "settings.notifications_updated",
						changes: { fields: Object.keys(update) },
					},
				});
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
		return this.findNotificationSettings(userId);
	}

	async changePassword(
		userId: string,
		body: ChangePasswordBody,
		currentSessionId?: string,
	): Promise<{ changed: true; otherSessionsRevoked: boolean }> {
		const credential = await this.prisma.userCredential.findUnique({
			where: { userId },
			select: { passwordHash: true },
		});
		if (
			!credential ||
			!(await verifyPassword(credential.passwordHash, body.currentPassword))
		) {
			throw new UnauthorizedError(
				"Current password is incorrect",
				"invalid_current_password",
			);
		}
		const passwordHash = await hashPassword(body.newPassword);
		try {
			await this.prisma.$transaction(async (tx) => {
				const changed = await tx.userCredential.updateMany({
					where: { userId },
					data: { passwordHash },
				});
				if (changed.count !== 1) {
					throw new NotFoundError("Settings owner not found");
				}
				await tx.auditLog.create({
					data: {
						actorId: userId,
						entityId: userId,
						entityType: "user",
						action: "settings.password_changed",
						changes: {
							sessionsPolicy: body.revokeOtherSessions
								? "other_sessions"
								: "none",
						},
					},
				});
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
		let revokedCount = 0;
		if (
			body.revokeOtherSessions &&
			currentSessionId &&
			this.sessions?.revokeAllExcept
		) {
			revokedCount = await this.sessions.revokeAllExcept(
				userId,
				currentSessionId,
			);
			if (revokedCount > 0) {
				await this.prisma.auditLog.create({
					data: {
						actorId: userId,
						entityId: userId,
						entityType: "user",
						action: "settings.sessions_revoked",
						changes: { count: revokedCount, currentSessionRetained: true },
					},
				});
			}
		}
		return { changed: true, otherSessionsRevoked: revokedCount > 0 };
	}

	async revokeSession(
		userId: string,
		sessionId: string,
	): Promise<{ revoked: true; sessionId: string }> {
		if (!this.sessions?.revokeById) {
			throw new InternalError("Session actions are unavailable");
		}
		const revoked = await this.sessions.revokeById(userId, sessionId);
		if (!revoked) throw new NotFoundError("Session not found");
		await this.prisma.auditLog.create({
			data: {
				actorId: userId,
				entityId: userId,
				entityType: "user",
				action: "settings.session_revoked",
				changes: { sessionId },
			},
		});
		return { revoked: true, sessionId };
	}

	async revokeAllSessions(userId: string): Promise<{
		revoked: true;
		revokedCount: number;
		currentSessionRevoked: true;
	}> {
		if (!this.sessions?.revokeAllForUser) {
			throw new InternalError("Session actions are unavailable");
		}
		const owner = await this.prisma.user.findUnique({
			where: { id: userId },
			select: { id: true },
		});
		if (!owner) throw new NotFoundError("Settings owner not found");
		const revokedCount = await this.sessions.revokeAllForUser(userId);
		await this.prisma.auditLog.create({
			data: {
				actorId: userId,
				entityId: userId,
				entityType: "user",
				action: "settings.sessions_revoked",
				changes: { count: revokedCount, currentSessionRevoked: true },
			},
		});
		return { revoked: true, revokedCount, currentSessionRevoked: true };
	}

	async deactivateAccount(userId: string): Promise<{ deactivated: true }> {
		try {
			await this.prisma.$transaction(async (tx) => {
				const changed = await tx.user.updateMany({
					where: { id: userId, isDeactivated: false },
					data: {
						isDeactivated: true,
						status: "deactivated",
						deactivatedDate: new Date(),
					},
				});
				if (changed.count !== 1)
					throw new NotFoundError("Settings owner not found");
				await tx.auditLog.create({
					data: {
						actorId: userId,
						entityId: userId,
						entityType: "user",
						action: "settings.account_deactivated",
						changes: { isDeactivated: true },
					},
				});
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
		if (this.sessions?.revokeAllForUser)
			await this.sessions.revokeAllForUser(userId);
		return { deactivated: true };
	}

	async deleteAccount(userId: string): Promise<{ deleted: true }> {
		try {
			await this.prisma.$transaction(async (tx) => {
				const owner = await tx.user.findUnique({
					where: { id: userId },
					select: { id: true },
				});
				if (!owner) throw new NotFoundError("Settings owner not found");
				await tx.auditLog.create({
					data: {
						actorId: null,
						entityId: userId,
						entityType: "user",
						action: "settings.account_deleted",
						changes: { deleted: true },
						metadata: { actorId: userId },
					},
				});
				await tx.user.delete({ where: { id: userId } });
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
		if (this.sessions?.revokeAllForUser)
			await this.sessions.revokeAllForUser(userId);
		return { deleted: true };
	}

	async findProfileSettings(
		userId: string,
	): Promise<ProfileSettingsRecord | null> {
		const [user, linkServices] = await Promise.all([
			this.prisma.user.findUnique({
				where: { id: userId },
				select: {
					username: true,
					role: true,
					firstName: true,
					lastName: true,
					avatarUrl: true,
					bio: true,
					job: true,
					employer: true,
					namePrefix: true,
					professionalTitle: true,
					locale: true,
					timeZone: true,
					profileLinks: {
						where: { service: { isActive: true } },
						orderBy: [{ position: "asc" }, { serviceKey: "asc" }],
						select: { position: true, serviceKey: true, href: true },
					},
				},
			}),
			this.prisma.userProfileLinkService.findMany({
				where: { isActive: true },
				orderBy: [{ sortOrder: "asc" }, { key: "asc" }],
				select: { key: true, name: true },
			}),
		]);
		if (!user) return null;
		return {
			username: user.username,
			role: user.role,
			firstName: user.firstName,
			lastName: user.lastName,
			avatarUrl: user.avatarUrl,
			bio: user.bio,
			job: user.job,
			workplace: user.employer,
			prefix: user.namePrefix,
			title: user.professionalTitle,
			locale: user.locale,
			timeZone: user.timeZone,
			links: user.profileLinks,
			linkServices,
		};
	}

	async findAccountSettings(
		userId: string,
	): Promise<AccountSettingsRecord | null> {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			select: {
				email: true,
				emailVerified: true,
				pendingEmail: true,
				profileVisibility: true,
				status: true,
				isDeactivated: true,
				deactivatedDate: true,
				createdAt: true,
			},
		});
		if (!user) return null;
		const credential = await this.prisma.userCredential.findUnique({
			where: { userId },
			select: { userId: true },
		});
		return {
			email: user.email,
			emailVerified: user.emailVerified,
			pendingEmail: user.pendingEmail,
			visibility: user.profileVisibility,
			status: user.status,
			isDeactivated: user.isDeactivated,
			deactivatedAt: user.deactivatedDate,
			hasPassword: credential !== null,
			createdAt: user.createdAt,
		};
	}

	async findNotificationSettings(
		userId: string,
	): Promise<NotificationSettingsRecord | null> {
		const [user, settings] = await Promise.all([
			this.prisma.user.findUnique({
				where: { id: userId },
				select: { timeZone: true },
			}),
			this.prisma.userNotificationSettings.findUnique({
				where: { userId },
				select: {
					enabled: true,
					logins: true,
					updates: true,
					marketing: true,
					mentions: true,
					universities: true,
					quiet: true,
					from: true,
					until: true,
				},
			}),
		]);
		if (!user) return null;
		return {
			...(settings ?? defaultNotificationSettings),
			effectiveTimeZone: user.timeZone ?? "UTC",
		};
	}

	async findSecuritySettings(
		userId: string,
		currentSessionId?: string,
	): Promise<SecuritySettingsRecord | null> {
		const owner = await this.prisma.user.findUnique({
			where: { id: userId },
			select: { id: true },
		});
		if (!owner) return null;
		const [sessions, loginEvents] = await Promise.all([
			this.sessions?.list(userId, MAX_SETTINGS_SESSIONS) ?? Promise.resolve([]),
			this.prisma.loginEvent.findMany({
				where: {
					userId,
					eventType: { in: ["login_success", "register"] },
				},
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
				take: MAX_LOGIN_EVENTS,
				select: {
					createdAt: true,
					browser: true,
					os: true,
					deviceType: true,
					countryCode: true,
					city: true,
					eventType: true,
				},
			}),
		]);
		return {
			sessions: sessions.map((session) => ({
				id: session.id,
				device: session.ua?.trim().slice(0, 120) || "Unknown device",
				location: session.ip ?? null,
				lastActivityAt: new Date(session.lastActivityAt * 1000),
				createdAt: new Date(session.createdAt * 1000),
				current: session.id === currentSessionId,
			})),
			recentLoginEvents: loginEvents.map((event) => ({
				eventAt: event.createdAt,
				device:
					[event.browser, event.os, event.deviceType]
						.filter((value): value is string => Boolean(value))
						.join(" / ")
						.slice(0, 120) || null,
				location:
					[event.city, event.countryCode]
						.filter((value): value is string => Boolean(value))
						.join(", ")
						.slice(0, 160) || null,
				eventType:
					event.eventType as SecuritySettingsRecord["recentLoginEvents"][number]["eventType"],
				success: true,
			})),
			twoFactor: { available: false, status: "unavailable", enabled: false },
			canRevokeAll: sessions.length > 0,
		};
	}

	async findProfile(userId: string): Promise<User | null> {
		return this.prisma.user.findUnique({ where: { id: userId } });
	}

	async findSavedQuizResults(userId: string): Promise<QuizResult[]> {
		return this.prisma.quizResult.findMany({
			where: { userId },
			orderBy: [{ createdAt: "desc" }, { id: "desc" }],
		});
	}

	async findPublicProfile(username: string) {
		return this.prisma.user.findUnique({
			where: {
				username,
				isDeactivated: false,
				status: { in: ["active", "pending"] },
			},
			select: {
				profileVisibility: true,
				username: true,
				firstName: true,
				lastName: true,
				role: true,
				avatarUrl: true,
				bio: true,
			},
		});
	}
	async findMyPosts(userId: string, query: DashboardQuery) {
		const where = {
			authorId: userId,
			deletedAt: null,
			university: { status: "published", deleted: false },
			status: { in: ["visible", "pending"] },
		};
		const [items, total] = await this.prisma.$transaction([
			this.prisma.question.findMany({
				where,
				include: {
					author: { select: { id: true, role: true } },
					university: { select: { slug: true } },
				},
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
				skip: (query.page - 1) * query.pageSize,
				take: query.pageSize,
			}),
			this.prisma.question.count({ where }),
		]);
		return { items, total };
	}

	async findMyReplies(userId: string, query: DashboardQuery) {
		const where = {
			authorId: userId,
			status: { in: ["visible", "pending"] },
			question: {
				university: { status: "published", deleted: false },
				status: { in: ["visible", "pending"] },
			},
		};
		const [items, total] = await this.prisma.$transaction([
			this.prisma.reply.findMany({
				where,
				include: {
					author: { select: { id: true, role: true } },
					question: {
						select: {
							id: true,
							title: true,
							deletedAt: true,
							university: { select: { slug: true } },
						},
					},
				},
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
				skip: (query.page - 1) * query.pageSize,
				take: query.pageSize,
			}),
			this.prisma.reply.count({ where }),
		]);
		return { items, total };
	}

	async findMyBookmarks(userId: string, query: DashboardBookmarksQuery) {
		const take = (query.page - 1) * query.pageSize + query.pageSize;
		const [
			universities,
			faculties,
			programs,
			universityTotal,
			facultyTotal,
			programTotal,
		] = await this.prisma.$transaction([
			this.prisma.universityBookmark.findMany({
				where: { userId, university: { deleted: false } },
				include: { university: { include: { universityTranslations: true } } },
				orderBy: [{ createdAt: "desc" }, { universityId: "desc" }],
				take,
			}),
			this.prisma.facultyBookmark.findMany({
				where: {
					userId,
					faculty: { deleted: false, university: { deleted: false } },
				},
				include: {
					faculty: {
						include: {
							facultyTranslations: true,
							university: { select: { slug: true } },
						},
					},
				},
				orderBy: [{ createdAt: "desc" }, { facultyId: "desc" }],
				take,
			}),
			this.prisma.programBookmark.findMany({
				where: {
					userId,
					program: {
						deleted: false,
						faculty: { deleted: false, university: { deleted: false } },
					},
				},
				include: {
					program: {
						include: {
							programTranslations: true,
							faculty: {
								include: {
									facultyTranslations: true,
									university: { include: { universityTranslations: true } },
								},
							},
						},
					},
				},
				orderBy: [{ createdAt: "desc" }, { programId: "desc" }],
				take,
			}),
			this.prisma.universityBookmark.count({
				where: { userId, university: { deleted: false } },
			}),
			this.prisma.facultyBookmark.count({
				where: {
					userId,
					faculty: { deleted: false, university: { deleted: false } },
				},
			}),
			this.prisma.programBookmark.count({
				where: {
					userId,
					program: {
						deleted: false,
						faculty: { deleted: false, university: { deleted: false } },
					},
				},
			}),
		]);
		return {
			universities,
			faculties,
			programs,
			total: universityTotal + facultyTotal + programTotal,
		};
	}

	async findMyBookmarkKeys(
		userId: string,
		universitySlug: string,
	): Promise<BookmarkKeysResponse | null> {
		try {
			return await this.prisma.$transaction(async (tx) => {
				const university = await tx.university.findFirst({
					where: { slug: universitySlug, status: "published", deleted: false },
					select: {
						id: true,
						universityBookmarks: {
							where: { userId },
							select: { userId: true },
						},
					},
				});
				if (!university) return null;

				const programs = await tx.program.findMany({
					where: {
						status: "published",
						deleted: false,
						faculty: {
							universityId: university.id,
							status: "published",
							deleted: false,
						},
					},
					orderBy: [{ facultyId: "asc" }, { slug: "asc" }, { id: "asc" }],
					select: {
						id: true,
						slug: true,
						faculty: { select: { slug: true } },
						programBookmarks: {
							where: { userId },
							select: { userId: true },
						},
					},
				});

				return {
					universitySlug,
					university: {
						id: university.id,
						saved: university.universityBookmarks.length > 0,
					},
					programs: programs.map((program) => ({
						facultySlug: program.faculty.slug,
						programSlug: program.slug,
						id: program.id,
						saved: program.programBookmarks.length > 0,
					})),
				};
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
	}

	async saveMyBookmark(
		userId: string,
		target: BookmarkTarget,
	): Promise<boolean> {
		try {
			return await this.prisma.$transaction(async (tx) => {
				if (target.type === "university") {
					const university = await tx.university.findFirst({
						where: {
							id: target.id,
							status: "published",
							deleted: false,
						},
						select: { id: true },
					});
					if (!university) return false;
					await tx.universityBookmark.createMany({
						data: { userId, universityId: university.id },
						skipDuplicates: true,
					});
					return true;
				}

				const program = await tx.program.findFirst({
					where: {
						id: target.id,
						status: "published",
						deleted: false,
						faculty: {
							status: "published",
							deleted: false,
							university: {
								status: "published",
								deleted: false,
							},
						},
					},
					select: { id: true },
				});
				if (!program) return false;
				await tx.programBookmark.createMany({
					data: { userId, programId: program.id },
					skipDuplicates: true,
				});
				return true;
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
	}

	async removeMyBookmark(
		userId: string,
		target: BookmarkTarget,
	): Promise<void> {
		try {
			if (target.type === "university") {
				await this.prisma.universityBookmark.deleteMany({
					where: { userId, universityId: target.id },
				});
				return;
			}
			await this.prisma.programBookmark.deleteMany({
				where: { userId, programId: target.id },
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
	}

	async updateProfile(userId: string, body: UpdateProfileBody): Promise<User> {
		try {
			return await this.prisma.user.update({
				where: { id: userId },
				data: {
					...(body.avatarUrl !== undefined && { avatarUrl: body.avatarUrl }),
					...(body.bio !== undefined && { bio: body.bio }),
					...(body.locale !== undefined && { locale: body.locale }),
					...(body.universityId !== undefined && {
						universityId: body.universityId,
					}),
					...(body.facultyId !== undefined && { facultyId: body.facultyId }),
					...(body.programId !== undefined && { programId: body.programId }),
					...(body.graduationYear !== undefined && {
						graduationYear: body.graduationYear,
					}),
				},
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
	}
}
