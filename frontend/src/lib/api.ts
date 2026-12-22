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

export const TERMS_VERSION = "1";

export interface RegisterRequest {
	username: string;
	email: string;
	password: string;
	firstName: string;
	lastName: string;
	role: "user" | "student";
	locale: "bs" | "en";
	termsAccepted: true;
	termsVersion: string;
}

export type EmailDelivery = "sent" | "failed" | "not_required";

export interface RegisterResponse {
	user: AuthUser;
	verificationRequired: boolean;
	emailDelivery: EmailDelivery;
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

export type DashboardStatus = "visible" | "pending";
export type DashboardBookmarkType = "university" | "faculty" | "program";

export interface DashboardAuthor {
	id: string;
	role: AuthRole;
}

export interface DashboardPost {
	id: string;
	universityId: string;
	universitySlug: string;
	title: string;
	body: string;
	status: DashboardStatus;
	replyCount: number;
	score: number;
	author: DashboardAuthor;
	createdAt: string;
	lastActivityAt: string;
	lockedAt: string | null;
	pinnedAt: string | null;
}

export interface DashboardReply {
	id: string;
	questionId: string;
	parentId: string | null;
	depth: number;
	body: string;
	status: DashboardStatus;
	score: number;
	author: DashboardAuthor;
	createdAt: string;
	question: {
		id: string;
		title: string;
		universitySlug: string;
	};
}

export interface DashboardBookmark {
	type: DashboardBookmarkType;
	id: string;
	name: string;
	universitySlug: string;
	facultySlug: string | null;
	programSlug: string | null;
	createdAt: string;
}

export interface PaginatedDashboardPosts {
	items: DashboardPost[];
	page: number;
	pageSize: number;
	total: number;
}

export interface PaginatedDashboardReplies {
	items: DashboardReply[];
	page: number;
	pageSize: number;
	total: number;
}

export interface PaginatedDashboardBookmarks {
	items: DashboardBookmark[];
	page: number;
	pageSize: number;
	total: number;
}

export type DashboardTab = "posts" | "replies" | "bookmarks";
export type DashboardTabPage =
	| PaginatedDashboardPosts
	| PaginatedDashboardReplies
	| PaginatedDashboardBookmarks;
export type DashboardTabItem =
	DashboardPost | DashboardReply | DashboardBookmark;

export interface DashboardTabCacheEntry {
	userId: string;
	tab: DashboardTab;
	locale: "bs" | "en";
	items: DashboardTabItem[];
	page: number;
	pageSize: number;
	total: number;
	fetchedAt: number;
}

export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
		readonly code?: string,
		readonly field?: string,
	) {
		super(message);
		this.name = "ApiError";
	}
}

/** A 401 is an expected auth state, distinct from a service/network failure. */
export class UnauthenticatedError extends ApiError {
	constructor(
		message = "Authentication required",
		code?: string,
		field?: string,
	) {
		super(message, 401, code, field);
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
	code?: unknown;
	field?: unknown;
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
		const code = typeof details?.code === "string" ? details.code : undefined;
		const field =
			typeof details?.field === "string" ? details.field : undefined;
		if (response.status === 401)
			throw new UnauthenticatedError(message, code, field);
		throw new ApiError(message, response.status, code, field);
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

export async function verifyEmail(token: string): Promise<{ verified: true }> {
	return requestJson("/api/auth/verify-email", {
		method: "POST",
		body: JSON.stringify({ token }),
	});
}

export async function resendVerification(
	email: string,
): Promise<{ accepted: true }> {
	return requestJson("/api/auth/resend-verification", {
		method: "POST",
		body: JSON.stringify({ email }),
	});
}

export async function login(input: LoginRequest): Promise<AuthResponse> {
	const result = await requestJson<AuthResponse>("/api/auth/login", {
		method: "POST",
		body: JSON.stringify(input),
	});
	return checkedAuth(result);
}

export async function register(
	input: RegisterRequest,
): Promise<RegisterResponse> {
	return requestJson<RegisterResponse>("/api/auth/register", {
		method: "POST",
		body: JSON.stringify(input),
	});
}

function isDashboardPage(value: unknown): value is DashboardTabPage {
	if (!value || typeof value !== "object") return false;
	const page = value as Partial<DashboardTabPage>;
	return (
		Array.isArray(page.items) &&
		Number.isInteger(page.page) &&
		Number.isInteger(page.pageSize) &&
		Number.isInteger(page.total)
	);
}

function checkedDashboardPage<T extends DashboardTabPage>(value: unknown): T {
	if (!isDashboardPage(value))
		throw new ApiProtocolError(new Error("Invalid dashboard content"));
	return value as T;
}

function dashboardPagePath(
	tab: DashboardTab,
	page: number,
	pageSize: number,
	locale?: "bs" | "en",
) {
	const params = new URLSearchParams({
		page: String(page),
		pageSize: String(pageSize),
	});
	if (tab === "bookmarks") params.set("locale", locale ?? "bs");
	return `/api/users/me/${tab}?${params.toString()}`;
}

export async function getMyPosts(
	page = 1,
	pageSize = 20,
	signal?: AbortSignal,
): Promise<PaginatedDashboardPosts> {
	return checkedDashboardPage<PaginatedDashboardPosts>(
		await requestJson(dashboardPagePath("posts", page, pageSize), { signal }),
	);
}

export async function getMyReplies(
	page = 1,
	pageSize = 20,
	signal?: AbortSignal,
): Promise<PaginatedDashboardReplies> {
	return checkedDashboardPage<PaginatedDashboardReplies>(
		await requestJson(dashboardPagePath("replies", page, pageSize), { signal }),
	);
}

export async function getMyBookmarks(
	page = 1,
	pageSize = 20,
	locale: "bs" | "en" = "bs",
	signal?: AbortSignal,
): Promise<PaginatedDashboardBookmarks> {
	return checkedDashboardPage<PaginatedDashboardBookmarks>(
		await requestJson(dashboardPagePath("bookmarks", page, pageSize, locale), {
			signal,
		}),
	);
}

const dashboardTabCache = new Map<string, DashboardTabCacheEntry>();
const dashboardPageRequests = new Map<string, Promise<DashboardTabPage>>();

function dashboardTabKey(
	userId: string,
	tab: DashboardTab,
	locale: "bs" | "en",
) {
	return `${userId}:${tab}:${locale}`;
}

function dashboardPageKey(
	userId: string,
	tab: DashboardTab,
	locale: "bs" | "en",
	page: number,
	pageSize: number,
) {
	return `${dashboardTabKey(userId, tab, locale)}:${page}:${pageSize}`;
}

export function clearDashboardCache() {
	dashboardTabCache.clear();
	dashboardPageRequests.clear();
}

export function getDashboardTabCache(
	userId: string,
	tab: DashboardTab,
	locale: "bs" | "en",
): DashboardTabCacheEntry | undefined {
	const key = dashboardTabKey(userId, tab, locale);
	const entry = dashboardTabCache.get(key);
	if (!entry) return undefined;
	if (Date.now() - entry.fetchedAt >= DASHBOARD_CACHE_TTL_MS) {
		dashboardTabCache.delete(key);
		return undefined;
	}
	return entry;
}

export function setDashboardTabCache(entry: DashboardTabCacheEntry) {
	dashboardTabCache.set(
		dashboardTabKey(entry.userId, entry.tab, entry.locale),
		entry,
	);
}

export async function getDashboardTabPage(
	userId: string,
	tab: DashboardTab,
	page: number,
	pageSize: number,
	locale: "bs" | "en",
	signal?: AbortSignal,
): Promise<DashboardTabPage> {
	const key = dashboardPageKey(userId, tab, locale, page, pageSize);
	const pending = dashboardPageRequests.get(key);
	if (pending) return pending;
	const request =
		tab === "posts"
			? getMyPosts(page, pageSize, signal)
			: tab === "replies"
				? getMyReplies(page, pageSize, signal)
				: getMyBookmarks(page, pageSize, locale, signal);
	const promise = request.finally(() => dashboardPageRequests.delete(key));
	dashboardPageRequests.set(key, promise);
	return promise;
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

/** Dashboard content is cached in browser memory only, never shared. */
export const DASHBOARD_CACHE_TTL_MS = 30_000;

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
		staleTime: DASHBOARD_CACHE_TTL_MS,
		gcTime: typeof window === "undefined" ? Infinity : DASHBOARD_CACHE_TTL_MS,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
		networkMode: "always" as const,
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
