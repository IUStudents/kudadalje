export type AuthRole =
	"user" | "student" | "alumni" | "eif" | "moderator" | "admin";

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

/** Actual GET /api/users/me route response; backend's exported schema omits savedQuiz. */
export interface UserMeResponse {
	profile: UserProfile;
	savedQuiz: {
		quizResults: SavedQuizResult[];
	};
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

export function getCurrentUser(): Promise<AuthResponse> {
	return requestJson<AuthResponse>("/api/auth/me");
}

export async function login(input: LoginRequest): Promise<AuthResponse> {
	const result = await requestJson<AuthResponse>("/api/auth/login", {
		method: "POST",
		body: JSON.stringify(input),
	});
	clearDashboardCache();
	return result;
}

export function getMyProfile(): Promise<UserMeResponse> {
	return requestJson<UserMeResponse>("/api/users/me");
}

/** Dashboard content is cached in browser memory only, never shared. */
export const DASHBOARD_CACHE_TTL_MS = 30_000;

let dashboardCache: {
	userId: string;
	fetchedAt: number;
	data: UserMeResponse;
} | null = null;

export function clearDashboardCache() {
	dashboardCache = null;
}

/**
 * Profile/dashboard content for the already-authenticated user, reused for
 * about 30 seconds. Callers must still run a fresh getCurrentUser() check
 * on each dashboard entry; this cache never proves authentication.
 */
export async function getDashboardProfile(
	userId: string,
): Promise<UserMeResponse> {
	if (
		dashboardCache?.userId === userId &&
		Date.now() - dashboardCache.fetchedAt < DASHBOARD_CACHE_TTL_MS
	)
		return dashboardCache.data;
	const data = await getMyProfile();
	if (data.profile.id !== userId) {
		clearDashboardCache();
		throw new ApiProtocolError(new Error("Profile identity mismatch"));
	}
	dashboardCache = { userId, fetchedAt: Date.now(), data };
	return data;
}

/** POST /api/auth/logout clears both cookies and answers 303 to /. */
export async function logout(): Promise<void> {
	if (typeof window === "undefined")
		throw new Error("The browser API client cannot run during SSR");
	try {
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
	} finally {
		clearDashboardCache();
	}
}
