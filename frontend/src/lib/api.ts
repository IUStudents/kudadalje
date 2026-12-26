import { infiniteQueryOptions, type QueryClient } from "@tanstack/react-query";
import type {
	FilterMiss,
	Preferences,
	RiasecType,
	Scores,
	Subject,
} from "./quiz/types";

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
	locale?: "bs" | "en";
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

export type CatalogSearchLocale = "bs" | "en";

export interface CatalogSearchUniversityItem {
	type: "university";
	id: string;
	slug: string;
	name: string;
}

export interface CatalogSearchProgramItem {
	type: "program";
	id: string;
	slug: string;
	name: string;
	universitySlug: string;
	facultySlug: string;
	universityName: string;
}

export type CatalogSearchItem =
	CatalogSearchUniversityItem | CatalogSearchProgramItem;

export interface CatalogSearchResponse {
	query: string;
	locale: CatalogSearchLocale;
	items: CatalogSearchItem[];
}

/** GET /api/users/me response: profile plus saved quiz state. */
export interface UserMeResponse {
	profile: UserProfile;
	savedQuiz: {
		quizResults: SavedQuizResult[];
	};
}

export type SettingsTab = "profile" | "account" | "security" | "notifications";
export type SettingsRole =
	"user" | "student" | "alumni" | "eif" | "moderator" | "admin";
export type SettingsProfileLink = {
	position: number;
	serviceKey: string;
	href: string;
};
export type SettingsProfileLinkService = {
	key: string;
	name: string;
};
export type SettingsProfile = {
	username: string;
	role: SettingsRole;
	firstName: string;
	lastName: string;
	avatarUrl: string | null;
	bio: string | null;
	job: string | null;
	workplace: string | null;
	prefix: string | null;
	title: string | null;
	locale: "bs" | "en";
	timeZone: string | null;
	links: SettingsProfileLink[];
	linkServices: SettingsProfileLinkService[];
};
export type SettingsAccount = {
	email: string;
	emailVerified: boolean;
	pendingEmail: { address: string; verificationRequired: true } | null;
	visibility: "public" | "members";
	status: "pending" | "active" | "suspended" | "deactivated";
	isDeactivated: boolean;
	deactivatedAt: string | null;
	hasPassword: boolean;
	createdAt: string;
};
export type SettingsNotifications = {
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
};
export type SettingsSession = {
	id: string;
	device: string;
	location: string | null;
	lastActivityAt: string;
	createdAt: string;
	current: boolean;
};
export type SettingsLoginEvent = {
	eventAt: string;
	device: string | null;
	location: string | null;
	eventType: "login_success" | "login_failure" | "register";
	success: boolean;
};
export type SettingsSecurity = {
	sessions: SettingsSession[];
	recentLoginEvents: SettingsLoginEvent[];
	twoFactor: { available: false; status: "unavailable"; enabled: false };
	canRevokeAll: boolean;
};
export type SettingsAggregate = {
	profile: SettingsProfile;
	account: SettingsAccount;
	security: SettingsSecurity;
	notifications: SettingsNotifications;
};
export type SettingsTabData = {
	profile: SettingsProfile;
	account: SettingsAccount;
	security: SettingsSecurity;
	notifications: SettingsNotifications;
};
export type SettingsProfilePatch = Partial<{
	firstName: string;
	lastName: string;
	avatarUrl: string | null;
	bio: string | null;
	job: string | null;
	workplace: string | null;
	prefix: string | null;
	title: string | null;
	locale: "bs" | "en";
	timeZone: string | null;
	links: SettingsProfileLink[];
}>;
export type SettingsAccountPatch = Partial<{
	visibility: SettingsAccount["visibility"];
	requestedEmail: string | null;
}>;
export type SettingsNotificationsPatch = Partial<
	Omit<SettingsNotifications, "effectiveTimeZone">
>;

export type DashboardStatus = "visible" | "pending";
export type DashboardBookmarkType = "university" | "faculty" | "program";

export interface DashboardAuthor {
	id: string;
	role: AuthRole;
}

export interface DashboardPost {
	revision: number;
	editedAt: string | null;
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
		deletedAt: string | null;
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

export interface RecommendedProgram {
	slug: string;
	name: string;
	facultySlug: string;
	facultyName: string;
	universitySlug: string;
	universityCode: string;
	universityName: string;
	teachingLanguage: "bs" | "en";
	/** Yearly full-time tuition; null when unknown. */
	tuitionBam: number | null;
	hasBudgetPlaces: boolean;
	/** Preferences this program does not meet. */
	misses: FilterMiss[];
}

export interface RecommendedOccupation {
	slug: string;
	name: string;
	percent: number;
	strongestType: RiasecType;
	matchedSubjects: Subject[];
	programs: RecommendedProgram[];
}

export interface SavedQuizResultCreated {
	id: string;
	hollandCode: string;
	createdAt: string;
	expiresAt: string | null;
}

export interface SharedQuizResult {
	id: string;
	scores: { r: number; i: number; a: number; s: number; e: number; c: number };
	preferences: Preferences;
	hollandCode: string;
	quizVersion: number;
	createdAt: string;
	expiresAt: string | null;
	occupations: RecommendedOccupation[];
}

export interface CatalogProgram {
	slug: string;
	name: string;
	ects: number | null;
	durationSemesters: number | null;
	hasEntranceExam: boolean | null;
	teachingLanguage: "bs" | "en";
	description: string;
	tuitionBam: number | null;
	hasBudgetPlaces: boolean;
	facultyName: string;
	universityCode: string;
	universityName: string;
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

export async function requestJson<T>(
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

async function requestText(
	path: string,
	init: RequestInit = {},
): Promise<string> {
	if (typeof window === "undefined") {
		throw new Error("The browser API client cannot run during SSR");
	}
	let response: Response;
	try {
		response = await fetch(path, {
			...init,
			credentials: "include",
			cache: "no-store",
			headers: { Accept: "text/csv", ...init.headers },
		});
	} catch (cause) {
		throw new ApiNetworkError(cause);
	}
	if (!response.ok) {
		let details: ProblemDetails | undefined;
		try {
			const payload: unknown = await response.json();
			if (isProblemDetails(payload)) details = payload;
		} catch {
			// The status is enough to classify an unreadable error response.
		}
		const message =
			(typeof details?.detail === "string" && details.detail) ||
			(typeof details?.title === "string" && details.title) ||
			`API request failed (${response.status})`;
		if (response.status === 401) throw new UnauthenticatedError(message);
		throw new ApiError(
			message,
			response.status,
			typeof details?.code === "string" ? details.code : undefined,
		);
	}
	return response.text();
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

export async function searchCatalog(
	query: string,
	locale: CatalogSearchLocale,
	limit: number,
	signal?: AbortSignal,
): Promise<CatalogSearchResponse> {
	const params = new URLSearchParams({
		q: query,
		locale,
		limit: String(limit),
	});
	return requestJson<CatalogSearchResponse>(
		`/api/catalog/search?${params.toString()}`,
		{ signal },
	);
}

export async function verifyEmail(token: string): Promise<{ verified: true }> {
	return requestJson("/api/auth/verify-email", {
		method: "POST",
		body: JSON.stringify({ token }),
	});
}

export async function verifyEmailChange(
	token: string,
): Promise<{ verified: true; email: string }> {
	const result = await requestJson<{ verified?: unknown; email?: unknown }>(
		"/api/auth/verify-email-change",
		{
			method: "POST",
			body: JSON.stringify({ token }),
		},
	);
	if (result?.verified !== true || typeof result.email !== "string") {
		throw new ApiProtocolError(
			new Error("Invalid email change verification response"),
		);
	}
	return { verified: true, email: result.email };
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

export const DASHBOARD_CACHE_TTL_MS = 30_000;
export const DASHBOARD_TAB_PAGE_SIZE = 20;
export const dashboardTabsKey = ["dashboard", "tabs"] as const;

export function dashboardTabOptions(
	userId: string,
	tab: DashboardTab,
	locale: "bs" | "en",
) {
	const bookmarks = tab === "bookmarks";
	return infiniteQueryOptions({
		queryKey: [
			...dashboardTabsKey,
			userId,
			tab,
			locale,
			DASHBOARD_TAB_PAGE_SIZE,
		] as const,
		initialPageParam: 1,
		queryFn: async ({ pageParam, signal }): Promise<DashboardTabPage> => {
			if (tab === "posts")
				return getMyPosts(pageParam, DASHBOARD_TAB_PAGE_SIZE, signal);
			if (tab === "replies")
				return getMyReplies(pageParam, DASHBOARD_TAB_PAGE_SIZE, signal);
			return getMyBookmarks(pageParam, DASHBOARD_TAB_PAGE_SIZE, locale, signal);
		},
		getNextPageParam: (lastPage) =>
			lastPage.items.length === 0 ||
			lastPage.page * lastPage.pageSize >= lastPage.total
				? undefined
				: lastPage.page + 1,
		staleTime: bookmarks ? Number.POSITIVE_INFINITY : 15_000,
		gcTime: bookmarks ? 0 : 300_000,
		refetchOnMount: bookmarks ? false : undefined,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
		networkMode: "always" as const,
	});
}

export function clearDashboardCache(client: QueryClient, userId?: string) {
	const queryKey = userId ? [...dashboardTabsKey, userId] : dashboardTabsKey;
	void client.cancelQueries({ queryKey });
	client.removeQueries({ queryKey });
}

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

export const settingsKey = ["settings"] as const;
export const SETTINGS_CACHE_TTL_MS = 15_000;

function settingsPath(tab: SettingsTab) {
	return `/api/users/me/settings/${tab}`;
}

export async function getSettingsTab<T extends SettingsTab>(
	tab: T,
	signal?: AbortSignal,
): Promise<SettingsTabData[T]> {
	return requestJson<SettingsTabData[T]>(settingsPath(tab), { signal });
}

export function settingsTabOptions<T extends SettingsTab>(
	userId: string,
	tab: T,
) {
	return {
		queryKey: [...settingsKey, userId, tab] as const,
		queryFn: ({ signal }: { signal: AbortSignal }) =>
			getSettingsTab(tab, signal),
		staleTime: SETTINGS_CACHE_TTL_MS,
		gcTime: 300_000,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
		networkMode: "always" as const,
	};
}

export async function patchProfileSettings(
	input: SettingsProfilePatch,
): Promise<SettingsProfile> {
	return requestJson<SettingsProfile>(settingsPath("profile"), {
		method: "PATCH",
		body: JSON.stringify(input),
	});
}

export async function patchAccountSettings(
	input: SettingsAccountPatch,
): Promise<SettingsAccount> {
	return requestJson<SettingsAccount>(settingsPath("account"), {
		method: "PATCH",
		body: JSON.stringify(input),
	});
}

export async function patchNotificationSettings(
	input: SettingsNotificationsPatch,
): Promise<SettingsNotifications> {
	return requestJson<SettingsNotifications>(settingsPath("notifications"), {
		method: "PATCH",
		body: JSON.stringify(input),
	});
}

export async function changePassword(input: {
	currentPassword: string;
	newPassword: string;
	revokeOtherSessions: boolean;
}): Promise<{ changed: true; otherSessionsRevoked: boolean }> {
	return requestJson("/api/users/me/settings/security/password", {
		method: "POST",
		body: JSON.stringify(input),
	});
}

export async function revokeSettingsSession(sessionId: string) {
	return requestJson<{ revoked: true; sessionId: string }>(
		`/api/users/me/settings/security/sessions/${encodeURIComponent(sessionId)}/revoke`,
		{ method: "POST" },
	);
}

export async function revokeAllSettingsSessions() {
	return requestJson<{
		revoked: true;
		revokedCount: number;
		currentSessionRevoked: true;
	}>("/api/users/me/settings/security/sessions/revoke-all", { method: "POST" });
}

export async function deactivateSettingsAccount() {
	return requestJson<{ deactivated: true }>(
		"/api/users/me/settings/account/deactivate",
		{
			method: "POST",
		},
	);
}

export async function deleteSettingsAccount() {
	return requestJson<{ deleted: true }>("/api/users/me/settings/account", {
		method: "DELETE",
	});
}

export async function exportSettings(): Promise<string> {
	return requestText("/api/users/me/settings/export");
}

export function clearSettingsCache(client: QueryClient, userId?: string) {
	const queryKey = userId ? [...settingsKey, userId] : settingsKey;
	void client.cancelQueries({ queryKey });
	client.removeQueries({ queryKey });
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

const CATALOG_CACHE_TTL_MS = 5 * 60_000;
const catalogQueryDefaults = {
	staleTime: CATALOG_CACHE_TTL_MS,
	// Keep results long enough to come back to them after reading about programs.
	// A finite time would leave a timer running for every server render.
	gcTime: typeof window === "undefined" ? Infinity : 30 * 60_000,
	refetchOnWindowFocus: false,
	refetchOnReconnect: false,
	retry: false,
	networkMode: "always" as const,
};

/** Sends six scores and the preferences. Individual answers stay in the browser. */
export function quizRecommendationsOptions(
	scores: Scores,
	preferences: Preferences,
	locale: "bs" | "en",
) {
	const { R: r, I: i, A: a, S: s, E: e, C: c } = scores;
	const { subjects, institutionType, language, budget } = preferences;
	const body = {
		locale,
		scores: { r, i, a, s, e, c },
		preferences: { subjects, institutionType, language, budget },
	};
	return {
		...catalogQueryDefaults,
		queryKey: ["quiz", "recommendations", body] as const,
		queryFn: async ({ signal }: { signal: AbortSignal }) => {
			const data = await requestJson<{ occupations: RecommendedOccupation[] }>(
				"/api/quiz/recommendations",
				{ method: "POST", body: JSON.stringify(body), signal },
			);
			if (!Array.isArray(data?.occupations))
				throw new ApiProtocolError(new Error("Invalid recommendations"));
			return data.occupations;
		},
	};
}

export async function saveQuizResult(
	scores: Scores,
	preferences: Preferences,
	signal?: AbortSignal,
): Promise<SavedQuizResultCreated> {
	const { R: r, I: i, A: a, S: s, E: e, C: c } = scores;
	const { subjects, institutionType, language, budget } = preferences;
	const data = await requestJson<SavedQuizResultCreated>("/api/quiz/results", {
		method: "POST",
		body: JSON.stringify({
			scores: { r, i, a, s, e, c },
			preferences: { subjects, institutionType, language, budget },
		}),
		signal,
	});
	if (
		typeof data?.id !== "string" ||
		data.id.length === 0 ||
		typeof data.hollandCode !== "string" ||
		typeof data.createdAt !== "string" ||
		!(data.expiresAt === null || typeof data.expiresAt === "string")
	) {
		throw new ApiProtocolError(new Error("Invalid saved quiz result"));
	}
	return data;
}

export function sharedQuizResultOptions(id: string, locale: "bs" | "en") {
	return {
		queryKey: ["quiz", "shared-result", id, locale] as const,
		queryFn: async ({ signal }: { signal: AbortSignal }) => {
			const data = await requestJson<SharedQuizResult>(
				`/api/quiz/results/${encodeURIComponent(id)}?locale=${locale}`,
				{ signal },
			);
			const s = data?.scores;
			const p = data?.preferences;
			if (
				typeof data?.id !== "string" ||
				!s ||
				typeof s.r !== "number" ||
				typeof s.i !== "number" ||
				typeof s.a !== "number" ||
				typeof s.s !== "number" ||
				typeof s.e !== "number" ||
				typeof s.c !== "number" ||
				!p ||
				!Array.isArray(p.subjects) ||
				!Array.isArray(data.occupations) ||
				typeof data.createdAt !== "string"
			) {
				throw new ApiProtocolError(new Error("Invalid shared quiz result"));
			}
			return data;
		},
		staleTime: CATALOG_CACHE_TTL_MS,
		gcTime: typeof window === "undefined" ? Infinity : 10 * 60_000,
		refetchOnWindowFocus: false,
		refetchOnReconnect: false,
		retry: false,
		networkMode: "always" as const,
	};
}

export function catalogProgramOptions(
	{ uni, faculty, program }: { uni: string; faculty: string; program: string },
	locale: "bs" | "en",
) {
	const path = [uni, faculty, program].map(encodeURIComponent).join("/");
	return {
		...catalogQueryDefaults,
		queryKey: ["catalog", "program", path, locale] as const,
		queryFn: async ({ signal }: { signal: AbortSignal }) => {
			const data = await requestJson<CatalogProgram>(
				`/api/catalog/programs/${path}?locale=${locale}`,
				{ signal },
			);
			if (typeof data?.name !== "string")
				throw new ApiProtocolError(new Error("Invalid program"));
			return data;
		},
	};
}
