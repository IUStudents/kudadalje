/** Timeouts, pagination caps and TTLs shared across modules. */

export const PAGINATION = {
	DEFAULT_PAGE_SIZE: 20,
	MAX_PAGE_SIZE: 100,
} as const;

export const SESSION = {
	COOKIE_NAME_DEFAULT: "sid",
	IDLE_TTL_S: 7 * 24 * 3600,
	ABSOLUTE_TTL_S: 30 * 24 * 3600,
} as const;

export const RATE_LIMIT = {
	/** Window for generic API rate limiting. */
	WINDOW_MS: 60_000,
	MAX: 120,
	/** Stricter limit for auth endpoints. */
	AUTH_MAX: 10,
} as const;

export const CATALOG_SEARCH = {
	MIN_QUERY_LENGTH: 3,
	MAX_QUERY_LENGTH: 80,
	DEFAULT_LIMIT: 10,
	MIN_LIMIT: 10,
	MAX_LIMIT: 20,
	RATE_LIMIT_MAX: 60,
} as const;

export const FORUM = {
	MAX_DEPTH: 5,
	TITLE_MAX_LEN: 150,
	QUESTION_MAX_LEN: 3000,
	REPLY_MAX_LEN: 2000,
} as const;

export const SURVEY = {
	AUTHOR_MAX_LEN: 32,
	COMMENT_MAX_LEN: 2000,
} as const;

export const QA = {
	MAX_CONTEXT_ITEMS: 10,
	ANSWER_MAX_LEN: 2000,
} as const;

export const SHUTDOWN_TIMEOUT_MS = 10_000;
