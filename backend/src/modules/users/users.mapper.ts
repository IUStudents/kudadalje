import type {
	DashboardBookmark,
	DashboardPost,
	DashboardReply,
	PaginatedDashboardBookmarks,
	PaginatedDashboardPosts,
	PaginatedDashboardReplies,
	Profile,
	SavedQuizState,
	SettingsProfileResponse,
} from "../../contracts/users.js";
import type { QuizResult, User } from "../../generated/prisma/client.js";
import type { ProfileSettingsRecord } from "./users.repository.js";

export function toProfile(user: User): Profile {
	return {
		id: user.id,
		username: user.username,
		email: user.email,
		firstName: user.firstName,
		lastName: user.lastName,
		role: user.role as Profile["role"],
		locale: user.locale as Profile["locale"],
		avatarUrl: user.avatarUrl,
		bio: user.bio,
		universityId: user.universityId,
		facultyId: user.facultyId,
		programId: user.programId,
		graduationYear: user.graduationYear,
		emailVerified: user.emailVerified,
		createdAt: user.createdAt.toISOString(),
	};
}

export function toSettingsProfileResponse(
	settings: ProfileSettingsRecord,
): SettingsProfileResponse {
	return {
		...settings,
		role: settings.role as SettingsProfileResponse["role"],
		locale: settings.locale as SettingsProfileResponse["locale"],
		prefix: settings.prefix as SettingsProfileResponse["prefix"],
	};
}

export function toDashboardPost(
	post: Parameters<typeof toQuestionDashboard>[0],
): DashboardPost {
	return {
		id: post.id,
		revision: post.revision,
		editedAt: post.editedAt?.toISOString() ?? null,
		universityId: post.universityId,
		universitySlug: post.university.slug,
		title: post.title,
		body: post.body,
		status: post.status as DashboardPost["status"],
		replyCount: post.replyCount,
		score: post.score,
		author: {
			id: post.author?.id ?? null,
			role: (post.author?.role ?? "user") as DashboardPost["author"]["role"],
		},
		createdAt: post.createdAt.toISOString(),
		lastActivityAt: post.lastActivityAt.toISOString(),
		lockedAt: post.lockedAt?.toISOString() ?? null,
		pinnedAt: post.pinnedAt?.toISOString() ?? null,
	};
}

type DashboardPostRow = {
	revision: number;
	editedAt: Date | null;
	id: string;
	universityId: string;
	university: { slug: string };
	title: string;
	body: string;
	status: string;
	replyCount: number;
	score: number;
	author: { id: string; role: string } | null;
	createdAt: Date;
	lastActivityAt: Date;
	lockedAt: Date | null;
	pinnedAt: Date | null;
};
function toQuestionDashboard(post: DashboardPostRow): DashboardPostRow {
	return post;
}

export function toDashboardReply(
	reply: Parameters<typeof toReplyDashboard>[0],
): DashboardReply {
	return {
		id: reply.id,
		questionId: reply.questionId,
		parentId: reply.parentId,
		depth: reply.depth,
		body: reply.body,
		status: reply.status as DashboardReply["status"],
		score: reply.score,
		author: {
			id: reply.author?.id ?? null,
			role: (reply.author?.role ?? "user") as DashboardReply["author"]["role"],
		},
		createdAt: reply.createdAt.toISOString(),
		question: {
			id: reply.question.id,
			deletedAt: reply.question.deletedAt?.toISOString() ?? null,
			title: reply.question.title,
			universitySlug: reply.question.university.slug,
		},
	};
}

type DashboardReplyRow = {
	id: string;
	questionId: string;
	parentId: string | null;
	depth: number;
	body: string;
	status: string;
	score: number;
	author: { id: string; role: string } | null;
	createdAt: Date;
	question: {
		deletedAt: Date | null;
		id: string;
		title: string;
		university: { slug: string };
	};
};
function toReplyDashboard(reply: DashboardReplyRow): DashboardReplyRow {
	return reply;
}

export function toDashboardPostsPage(
	items: DashboardPostRow[],
	page: number,
	pageSize: number,
	total: number,
): PaginatedDashboardPosts {
	return { items: items.map(toDashboardPost), page, pageSize, total };
}
export function toDashboardRepliesPage(
	items: DashboardReplyRow[],
	page: number,
	pageSize: number,
	total: number,
): PaginatedDashboardReplies {
	return { items: items.map(toDashboardReply), page, pageSize, total };
}

export function toDashboardBookmarkPages(
	rows: Awaited<
		ReturnType<
			import("./users.repository.js").UsersRepository["findMyBookmarks"]
		>
	>,
	locale: "bs" | "en",
	page: number,
	pageSize: number,
): PaginatedDashboardBookmarks {
	const bookmarks: DashboardBookmark[] = [
		...rows.universities.map((bookmark) => ({
			type: "university" as const,
			id: bookmark.universityId,
			name:
				bookmark.university.universityTranslations.find(
					(t) => t.locale === locale,
				)?.name ??
				bookmark.university.universityTranslations.find(
					(t) => t.locale === "bs",
				)?.name ??
				bookmark.university.slug,
			universitySlug: bookmark.university.slug,
			facultySlug: null,
			programSlug: null,
			createdAt: bookmark.createdAt.toISOString(),
		})),
		...rows.faculties.map((bookmark) => ({
			type: "faculty" as const,
			id: bookmark.facultyId,
			name:
				bookmark.faculty.facultyTranslations.find((t) => t.locale === locale)
					?.name ??
				bookmark.faculty.facultyTranslations.find((t) => t.locale === "bs")
					?.name ??
				bookmark.faculty.slug,
			universitySlug: bookmark.faculty.university.slug,
			facultySlug: bookmark.faculty.slug,
			programSlug: null,
			createdAt: bookmark.createdAt.toISOString(),
		})),
		...rows.programs.map((bookmark) => ({
			type: "program" as const,
			id: bookmark.programId,
			name:
				bookmark.program.programTranslations.find((t) => t.locale === locale)
					?.name ??
				bookmark.program.programTranslations.find((t) => t.locale === "bs")
					?.name ??
				bookmark.program.slug,
			universitySlug: bookmark.program.faculty.university.slug,
			facultySlug: bookmark.program.faculty.slug,
			programSlug: bookmark.program.slug,
			createdAt: bookmark.createdAt.toISOString(),
		})),
	];
	const typeOrder = { university: 0, faculty: 1, program: 2 };
	bookmarks.sort(
		(a, b) =>
			b.createdAt.localeCompare(a.createdAt) ||
			typeOrder[a.type] - typeOrder[b.type] ||
			b.id.localeCompare(a.id),
	);
	return {
		items: bookmarks.slice((page - 1) * pageSize, page * pageSize),
		page,
		pageSize,
		total: rows.total,
	};
}

export function toSavedQuizState(results: QuizResult[]): SavedQuizState {
	return {
		quizResults: results.map((r) => ({
			id: r.id,
			createdAt: r.createdAt.toISOString(),
			hollandCode: r.hollandCode,
			quizVersion: r.quizVersion,
		})),
	};
}
