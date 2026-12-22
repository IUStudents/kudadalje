const authRoles = [
	"user",
	"student",
	"alumni",
	"eif",
	"moderator",
	"admin",
] as const;
export type AuthRole = (typeof authRoles)[number];

export interface AuthUser {
	id: string;
	username: string;
	email: string;
	firstName: string;
	lastName: string;
	role: AuthRole;
	locale: "bs" | "en";
	avatarUrl: string | null;
}

export interface AuthResponse {
	user: AuthUser;
}

export interface LoginRequest {
	identifier: string;
	password: string;
	rememberMe?: boolean;
}

export interface UserProfile extends AuthUser {
	bio: string | null;
	universityId: string | null;
	facultyId: string | null;
	programId: string | null;
	graduationYear: number | null;
	emailVerified: boolean;
	createdAt: string;
}

export interface SavedQuizResult {
	id: string;
	createdAt: string;
	hollandCode: string;
	quizVersion: number;
}

/** GET /api/users/me response: profile plus saved quiz state. */
export interface UserMeResponse {
	profile: UserProfile;
	savedQuiz: {
		quizResults: SavedQuizResult[];
	};
}

export interface ActivityPage<T> {
	items: T[];
	page: number;
	pageSize: number;
	total: number;
}

interface DashboardItem {
	id: string;
	body: string;
	status: "visible" | "pending";
	createdAt: string;
}

/** The parts of a GET /api/users/me/posts item that the dashboard shows. */
export interface DashboardPost extends DashboardItem {
	universitySlug: string;
	title: string;
	replyCount: number;
}

/** The parts of a GET /api/users/me/replies item that the dashboard shows. */
export interface DashboardReply extends DashboardItem {
	question: { id: string; title: string; universitySlug: string };
}

export interface DashboardBookmark {
	type: "university" | "faculty" | "program";
	id: string;
	name: string;
	universitySlug: string;
	facultySlug: string | null;
	programSlug: string | null;
	createdAt: string;
}

export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
		this.name = "ApiError";
	}
}

/** A 401 is an expected auth state, distinct from a service/network failure. */
export class UnauthenticatedError extends ApiError {
	constructor(message = "Authentication required") {
		super(message, 401);
		this.name = "UnauthenticatedError";
	}
}

export class ApiNetworkError extends Error {
	constructor(cause: unknown) {
		super("The API could not be reached", { cause });
		this.name = "ApiNetworkError";
	}
}

export class ApiProtocolError extends Error {
	constructor(cause: unknown) {
		super("The API returned an unreadable response", { cause });
		this.name = "ApiProtocolError";
	}
}

interface ProblemDetails {
	title?: unknown;
	detail?: unknown;
}

function isProblemDetails(value: unknown): value is ProblemDetails {
	return typeof value === "object" && value !== null;
}

async function requestJson<T>(
	path: string,
	init: RequestInit = {},
): Promise<T> {
	if (typeof window === "undefined") {
		throw new Error("The browser API client cannot run during SSR");
	}

	let response: Response;
	try {
		response = await fetch(path, {
			...init,
			credentials: "include",
			cache: "no-store",
			headers: {
				Accept: "application/json",
				...(init.body ? { "Content-Type": "application/json" } : {}),
				...init.headers,
			},
		});
	} catch (cause) {
		throw new ApiNetworkError(cause);
	}

	let payload: unknown;
	try {
		payload = await response.json();
	} catch (cause) {
		if (response.ok) throw new ApiProtocolError(cause);
		payload = undefined;
	}

	if (!response.ok) {
		const details = isProblemDetails(payload) ? payload : undefined;
		const message =
			(typeof details?.detail === "string" && details.detail) ||
			(typeof details?.title === "string" && details.title) ||
			`API request failed (${response.status})`;
		if (response.status === 401) throw new UnauthenticatedError(message);
		throw new ApiError(message, response.status);
	}

	return payload as T;
}

function isAuthUser(value: unknown): value is AuthUser {
	if (!value || typeof value !== "object") return false;
	const user = value as Partial<AuthUser>;
	return (
		typeof user.id === "string" &&
		user.id.length > 0 &&
		typeof user.username === "string" &&
		typeof user.email === "string" &&
		typeof user.firstName === "string" &&
		typeof user.lastName === "string" &&
		(user.locale === "bs" || user.locale === "en") &&
		(user.avatarUrl === null || typeof user.avatarUrl === "string") &&
		authRoles.some((role) => role === user.role)
	);
}

function checkedAuth(result: AuthResponse) {
	if (!isAuthUser(result?.user))
		throw new ApiProtocolError(new Error("Invalid session user"));
	return result;
}

export async function getCurrentUser(
	signal?: AbortSignal,
): Promise<AuthResponse> {
	return checkedAuth(
		await requestJson<AuthResponse>("/api/auth/me", { signal }),
	);
}

export async function login(input: LoginRequest): Promise<AuthResponse> {
	const result = await requestJson<AuthResponse>("/api/auth/login", {
		method: "POST",
		body: JSON.stringify(input),
	});
	return checkedAuth(result);
}

export async function getMyProfile(
	signal?: AbortSignal,
): Promise<UserMeResponse> {
	const data = await requestJson<UserMeResponse>("/api/users/me", { signal });
	const profile = data?.profile;
	const results = data?.savedQuiz?.quizResults;
	if (
		!isAuthUser(profile) ||
		typeof profile.createdAt !== "string" ||
		!(profile.bio === null || typeof profile.bio === "string") ||
		!Array.isArray(results) ||
		!results.every(
			(item) =>
				item &&
				typeof item.id === "string" &&
				typeof item.hollandCode === "string" &&
				typeof item.createdAt === "string" &&
				Number.isInteger(item.quizVersion),
		)
	)
		throw new ApiProtocolError(new Error("Invalid dashboard data"));
	return data;
}

function isDashboardItem(value: unknown): value is DashboardItem {
	if (!value || typeof value !== "object") return false;
	const item = value as Partial<DashboardItem>;
	return (
		typeof item.id === "string" &&
		typeof item.body === "string" &&
		typeof item.createdAt === "string" &&
		(item.status === "visible" || item.status === "pending")
	);
}

function isPost(value: unknown): value is DashboardPost {
	if (!isDashboardItem(value)) return false;
	const post = value as Partial<DashboardPost>;
	return (
		typeof post.title === "string" &&
		typeof post.universitySlug === "string" &&
		Number.isInteger(post.replyCount)
	);
}

function isReply(value: unknown): value is DashboardReply {
	if (!isDashboardItem(value)) return false;
	const { question } = value as Partial<DashboardReply>;
	return (
		typeof question?.id === "string" &&
		typeof question.title === "string" &&
		typeof question.universitySlug === "string"
	);
}

function isBookmark(value: unknown): value is DashboardBookmark {
	if (!value || typeof value !== "object") return false;
	const item = value as Partial<DashboardBookmark>;
	return (
		typeof item.id === "string" &&
		typeof item.name === "string" &&
		typeof item.universitySlug === "string" &&
		typeof item.createdAt === "string" &&
		(item.type === "university" ||
			(typeof item.facultySlug === "string" &&
				(item.type === "faculty" ||
					(item.type === "program" && typeof item.programSlug === "string"))))
	);
}

async function getActivityPage<T>(
	path: string,
	isItem: (value: unknown) => value is T,
	signal?: AbortSignal,
): Promise<ActivityPage<T>> {
	const data = await requestJson<ActivityPage<T>>(path, { signal });
	if (
		!Array.isArray(data?.items) ||
		!data.items.every(isItem) ||
		!Number.isInteger(data.page) ||
		!Number.isInteger(data.total) ||
		!Number.isInteger(data.pageSize) ||
		data.pageSize < 1
	)
		throw new ApiProtocolError(new Error("Invalid dashboard activity"));
	return data;
}

export type ActivityLoader<T> = (
	page: number,
	signal?: AbortSignal,
) => Promise<ActivityPage<T>>;

export const getMyPosts: ActivityLoader<DashboardPost> = (page, signal) =>
	getActivityPage(`/api/users/me/posts?page=${page}`, isPost, signal);

export const getMyReplies: ActivityLoader<DashboardReply> = (page, signal) =>
	getActivityPage(`/api/users/me/replies?page=${page}`, isReply, signal);

/** Names come back in the requested language, falling back to Bosnian. */
export function getMyBookmarks(
	locale: "bs" | "en",
): ActivityLoader<DashboardBookmark> {
	return (page, signal) =>
		getActivityPage(
			`/api/users/me/bookmarks?page=${page}&locale=${locale}`,
			isBookmark,
			signal,
		);
}

/** Dashboard content is cached in browser memory only, never shared. */
export const DASHBOARD_CACHE_TTL_MS = 30_000;

const privateQuery = {
	staleTime: DASHBOARD_CACHE_TTL_MS,
	gcTime: typeof window === "undefined" ? Infinity : DASHBOARD_CACHE_TTL_MS,
	refetchOnWindowFocus: false,
	refetchOnReconnect: false,
	retry: false,
	networkMode: "always" as const,
};

/** Prefix of every private dashboard query, cleared when the account changes. */
export const profileKey = ["dashboard", "profile"] as const;
export function dashboardQuery(userId: string) {
	return {
		queryKey: [...profileKey, userId],
		queryFn: async ({ signal }: { signal: AbortSignal }) => {
			const data = await getMyProfile(signal);
			if (data.profile.id !== userId)
				throw new ApiProtocolError(new Error("Profile identity mismatch"));
			return data;
		},
		...privateQuery,
	};
}

/** `section` must identify everything `load` depends on besides the page. */
export function activityQuery<T>(
	userId: string,
	section: string,
	page: number,
	load: ActivityLoader<T>,
) {
	return {
		queryKey: [...profileKey, userId, section, page],
		queryFn: ({ signal }: { signal: AbortSignal }) => load(page, signal),
		...privateQuery,
	};
}

/** POST /api/auth/logout clears both cookies and answers 303 to /. */
export async function logout(): Promise<void> {
	if (typeof window === "undefined")
		throw new Error("The browser API client cannot run during SSR");
	let response: Response;
	try {
		response = await fetch("/api/auth/logout", {
			method: "POST",
			credentials: "include",
			cache: "no-store",
			redirect: "manual",
			headers: { Accept: "application/json" },
		});
	} catch (cause) {
		throw new ApiNetworkError(cause);
	}
	if (
		response.ok ||
		response.status === 303 ||
		response.type === "opaqueredirect"
	)
		return;
	if (response.status === 401) throw new UnauthenticatedError();
	throw new ApiError(
		`API request failed (${response.status})`,
		response.status,
	);
}
