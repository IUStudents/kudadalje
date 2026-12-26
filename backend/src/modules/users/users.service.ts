import type {
	BookmarkKeysQuery,
	BookmarkKeysResponse,
	BookmarkRemovedResponse,
	BookmarkSavedResponse,
	BookmarkTarget,
	DashboardBookmarksQuery,
	DashboardQuery,
	PaginatedDashboardBookmarks,
	PaginatedDashboardPosts,
	PaginatedDashboardReplies,
	Profile,
	SettingsAccountPatchBody,
	SettingsAccountResponse,
	SettingsAggregateResponse,
	SettingsExportResponse,
	SettingsNotificationsPatchBody,
	SettingsNotificationsResponse,
	SettingsProfilePatchBody,
	SettingsProfileResponse,
	SettingsSecurityResponse,
	UpdateProfileBody,
	UserMeResponse,
} from "../../contracts/users.js";
import { NotFoundError, UnauthorizedError } from "../../lib/errors.js";
import type { VerificationEmail } from "../../lib/mail.js";
import {
	toDashboardBookmarkPages,
	toDashboardPostsPage,
	toDashboardRepliesPage,
	toProfile,
	toSavedQuizState,
	toSettingsProfileResponse,
} from "./users.mapper.js";
import type {
	AccountSettingsRecord,
	NotificationSettingsRecord,
	SecuritySettingsRecord,
	SettingsExportRecord,
	UsersRepository,
} from "./users.repository.js";

type UsersServiceOptions = {
	publicUrl?: string;
	sendEmailChangeVerification?: (message: VerificationEmail) => Promise<void>;
	logMailFailure?: () => void;
};

/** Business rules for users. Private dashboard data is owner-only. */
export class UsersService {
	constructor(
		private repo: UsersRepository,
		private options: UsersServiceOptions = {},
	) {}

	async getPublicProfile(username: string, member: boolean) {
		const user = await this.repo.findPublicProfile(username);
		if (!user) throw new NotFoundError("Profile unavailable");
		const { profileVisibility, role, ...profile } = user;
		if (profileVisibility === "members" && !member)
			return { membersOnly: true as const };
		return {
			membersOnly: false as const,
			profile: { ...profile, role: role as Profile["role"] },
		};
	}
	async getSettingsAggregate(
		userId: string,
		currentSessionId?: string,
	): Promise<SettingsAggregateResponse> {
		const [profile, account, security, notifications] = await Promise.all([
			this.repo.findProfileSettings(userId),
			this.repo.findAccountSettings(userId),
			this.repo.findSecuritySettings(userId, currentSessionId),
			this.repo.findNotificationSettings(userId),
		]);
		if (!profile || !account || !security || !notifications) {
			throw new NotFoundError("Settings owner not found");
		}
		return {
			profile: toSettingsProfileResponse(profile),
			account: toSettingsAccountResponse(account),
			security: toSettingsSecurityResponse(security),
			notifications: toSettingsNotificationsResponse(notifications),
		};
	}

	async getProfileSettings(userId: string): Promise<SettingsProfileResponse> {
		const settings = await this.repo.findProfileSettings(userId);
		if (!settings) throw new NotFoundError("Settings owner not found");
		return toSettingsProfileResponse(settings);
	}

	async updateProfileSettings(
		userId: string,
		body: SettingsProfilePatchBody,
	): Promise<SettingsProfileResponse> {
		const settings = await this.repo.updateProfileSettings(userId, body);
		if (!settings) throw new NotFoundError("Settings owner not found");
		return toSettingsProfileResponse(settings);
	}

	async getAccountSettings(userId: string): Promise<SettingsAccountResponse> {
		const settings = await this.repo.findAccountSettings(userId);
		if (!settings) throw new NotFoundError("Settings owner not found");
		return toSettingsAccountResponse(settings);
	}

	async updateAccountSettings(
		userId: string,
		body: SettingsAccountPatchBody,
	): Promise<SettingsAccountResponse> {
		const result = await this.repo.updateAccountSettings(userId, body);
		if (!result) throw new NotFoundError("Settings owner not found");
		if (result.emailChangeToken && body.requestedEmail) {
			await this.sendEmailChangeVerification(
				userId,
				body.requestedEmail,
				result.emailChangeToken,
			);
		}
		return toSettingsAccountResponse(result.settings);
	}

	async getSecuritySettings(
		userId: string,
		currentSessionId?: string,
	): Promise<SettingsSecurityResponse> {
		const settings = await this.repo.findSecuritySettings(
			userId,
			currentSessionId,
		);
		if (!settings) throw new NotFoundError("Settings owner not found");
		return toSettingsSecurityResponse(settings);
	}

	async getNotificationSettings(
		userId: string,
	): Promise<SettingsNotificationsResponse> {
		const settings = await this.repo.findNotificationSettings(userId);
		if (!settings) throw new NotFoundError("Settings owner not found");
		return toSettingsNotificationsResponse(settings);
	}

	async updateNotificationSettings(
		userId: string,
		body: SettingsNotificationsPatchBody,
	): Promise<SettingsNotificationsResponse> {
		const settings = await this.repo.updateNotificationSettings(userId, body);
		if (!settings) throw new NotFoundError("Settings owner not found");
		return toSettingsNotificationsResponse(settings);
	}

	async changePassword(
		userId: string,
		body: Parameters<UsersRepository["changePassword"]>[1],
		currentSessionId?: string,
	) {
		return this.repo.changePassword(userId, body, currentSessionId);
	}

	async revokeSession(userId: string, sessionId: string) {
		return this.repo.revokeSession(userId, sessionId);
	}

	async revokeAllSessions(userId: string) {
		return this.repo.revokeAllSessions(userId);
	}

	async deactivateAccount(userId: string) {
		return this.repo.deactivateAccount(userId);
	}

	async deleteAccount(userId: string) {
		return this.repo.deleteAccount(userId);
	}

	async verifyEmailChange(token: string) {
		return this.repo.verifyEmailChange(token);
	}

	async exportSettings(userId: string): Promise<SettingsExportResponse> {
		const data = await this.repo.findSettingsExportData(userId);
		if (!data) throw new NotFoundError("Settings owner not found");
		return settingsExportToCsv(data);
	}

	private async sendEmailChangeVerification(
		userId: string,
		requestedEmail: string,
		rawToken: string,
	): Promise<void> {
		const send = this.options.sendEmailChangeVerification;
		if (!send || !this.options.publicUrl) {
			this.options.logMailFailure?.();
			return;
		}
		const profile = await this.repo.findProfileSettings(userId);
		const locale = profile?.locale === "en" ? "en" : "bs";
		const path =
			locale === "en"
				? "/en/settings/account/verify-email"
				: "/settings/account/verify-email";
		try {
			await send({
				to: requestedEmail,
				locale,
				verificationUrl: `${new URL(path, this.options.publicUrl).toString()}?token=${encodeURIComponent(rawToken)}`,
			});
		} catch {
			this.options.logMailFailure?.();
		}
	}

	async getMe(userId: string): Promise<UserMeResponse> {
		const user = await this.repo.findProfile(userId);
		if (!user) throw new UnauthorizedError();
		const saved = await this.repo.findSavedQuizResults(userId);
		return { profile: toProfile(user), savedQuiz: toSavedQuizState(saved) };
	}

	async getMyPosts(
		userId: string,
		query: DashboardQuery,
	): Promise<PaginatedDashboardPosts> {
		const result = await this.repo.findMyPosts(userId, query);
		return toDashboardPostsPage(
			result.items,
			query.page,
			query.pageSize,
			result.total,
		);
	}

	async getMyReplies(
		userId: string,
		query: DashboardQuery,
	): Promise<PaginatedDashboardReplies> {
		const result = await this.repo.findMyReplies(userId, query);
		return toDashboardRepliesPage(
			result.items,
			query.page,
			query.pageSize,
			result.total,
		);
	}

	async getMyBookmarks(
		userId: string,
		query: DashboardBookmarksQuery,
	): Promise<PaginatedDashboardBookmarks> {
		const result = await this.repo.findMyBookmarks(userId, query);
		return toDashboardBookmarkPages(
			result,
			query.locale,
			query.page,
			query.pageSize,
		);
	}

	async getMyBookmarkKeys(
		userId: string,
		query: BookmarkKeysQuery,
	): Promise<BookmarkKeysResponse> {
		const result = await this.repo.findMyBookmarkKeys(
			userId,
			query.universitySlug,
		);
		if (!result) throw new NotFoundError("Bookmark university unavailable");
		return result;
	}

	async saveMyBookmark(
		userId: string,
		target: BookmarkTarget,
	): Promise<BookmarkSavedResponse> {
		const available = await this.repo.saveMyBookmark(userId, target);
		if (!available) throw new NotFoundError("Bookmark target unavailable");
		return { ...target, saved: true };
	}

	async removeMyBookmark(
		userId: string,
		target: BookmarkTarget,
	): Promise<BookmarkRemovedResponse> {
		await this.repo.removeMyBookmark(userId, target);
		return { ...target, saved: false };
	}

	async updateMe(userId: string, body: UpdateProfileBody): Promise<Profile> {
		const user = await this.repo.updateProfile(userId, body);
		return toProfile(user);
	}
}

function toSettingsAccountResponse(
	settings: AccountSettingsRecord,
): SettingsAccountResponse {
	return {
		email: settings.email,
		emailVerified: settings.emailVerified,
		pendingEmail: settings.pendingEmail
			? {
					address: settings.pendingEmail,
					verificationRequired: true,
				}
			: null,
		visibility: settings.visibility as SettingsAccountResponse["visibility"],
		status: settings.status as SettingsAccountResponse["status"],
		isDeactivated: settings.isDeactivated,
		deactivatedAt: settings.deactivatedAt?.toISOString() ?? null,
		hasPassword: settings.hasPassword,
		createdAt: settings.createdAt.toISOString(),
	};
}

function toSettingsNotificationsResponse(
	settings: NotificationSettingsRecord,
): SettingsNotificationsResponse {
	return settings;
}

function toSettingsSecurityResponse(
	settings: SecuritySettingsRecord,
): SettingsSecurityResponse {
	return {
		sessions: settings.sessions.map((session) => ({
			...session,
			lastActivityAt: session.lastActivityAt.toISOString(),
			createdAt: session.createdAt.toISOString(),
		})),
		recentLoginEvents: settings.recentLoginEvents.map((event) => ({
			...event,
			eventAt: event.eventAt.toISOString(),
		})),
		twoFactor: settings.twoFactor,
		canRevokeAll: settings.canRevokeAll,
	};
}

function settingsExportToCsv(data: SettingsExportRecord): string {
	const rows: string[][] = [["section", "field", "value"]];
	const add = (section: string, field: string, value: unknown) => {
		rows.push([
			section,
			field,
			value instanceof Date ? value.toISOString() : String(value ?? ""),
		]);
	};

	for (const [field, value] of Object.entries(data.profile))
		add("profile", field, value);
	for (const link of data.links) {
		add("links", `${link.position}.${link.serviceKey}.href`, link.href);
	}
	if (data.notifications) {
		for (const [field, value] of Object.entries(data.notifications)) {
			add("notifications", field, value);
		}
	}
	for (const result of data.quizResults) {
		add(
			"quizResults",
			result.id,
			`${result.hollandCode}|${result.quizVersion}|${result.createdAt.toISOString()}`,
		);
	}
	for (const post of data.posts) {
		add(
			"posts",
			post.id,
			`${post.title}|${post.body}|${post.status}|${post.createdAt.toISOString()}`,
		);
	}
	for (const reply of data.replies) {
		add(
			"replies",
			reply.id,
			`${reply.questionId}|${reply.body}|${reply.status}|${reply.createdAt.toISOString()}`,
		);
	}
	for (const bookmark of data.bookmarks) {
		add(
			"bookmarks",
			bookmark.type,
			`${bookmark.id}|${bookmark.createdAt.toISOString()}`,
		);
	}
	for (const event of data.loginEvents) {
		add(
			"loginEvents",
			event.eventType,
			[
				event.createdAt.toISOString(),
				event.browser,
				event.os,
				event.deviceType,
				event.countryCode,
				event.city,
			]
				.map((value) => value ?? "")
				.join("|"),
		);
	}

	return `${rows
		.map((row) =>
			row.map((value) => `"${value.replaceAll('"', '""')}"`).join(","),
		)
		.join("\n")}\n`;
}
