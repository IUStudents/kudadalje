import type {
	DashboardBookmarksQuery,
	DashboardQuery,
	PaginatedDashboardBookmarks,
	PaginatedDashboardPosts,
	PaginatedDashboardReplies,
	Profile,
	UpdateProfileBody,
	UserMeResponse,
} from "../../contracts/users.js";
import { UnauthorizedError } from "../../lib/errors.js";
import {
	toDashboardBookmarkPages,
	toDashboardPostsPage,
	toDashboardRepliesPage,
	toProfile,
	toSavedQuizState,
} from "./users.mapper.js";
import type { UsersRepository } from "./users.repository.js";

/** Business rules for users. Private dashboard data is owner-only. */
export class UsersService {
	constructor(private repo: UsersRepository) {}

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

	async updateMe(userId: string, body: UpdateProfileBody): Promise<Profile> {
		const user = await this.repo.updateProfile(userId, body);
		return toProfile(user);
	}
}
