const DEFAULT_SSR_TIMEOUT_MS = 5_000;
const LOCAL_HTTP_HOSTS = new Set([
	"localhost",
	"127.0.0.1",
	"::1",
	"[::1]",
	"caddy",
]);

export class PublicApiHttpError extends Error {
	constructor(
		readonly status: number,
		readonly path: string,
	) {
		super(`Public API request failed (${status})`);
		this.name = "PublicApiHttpError";
	}
}

export class PublicApiNotFoundError extends PublicApiHttpError {
	constructor(path: string) {
		super(404, path);
		this.name = "PublicApiNotFoundError";
	}
}

export class PublicApiNetworkError extends Error {
	constructor(cause: unknown) {
		super("The public API could not be reached", { cause });
		this.name = "PublicApiNetworkError";
	}
}

export class PublicApiProtocolError extends Error {
	constructor(cause: unknown) {
		super("The public API returned an invalid response", { cause });
		this.name = "PublicApiProtocolError";
	}
}

function readServerEnv(name: string): string | undefined {
	const runtime = globalThis as {
		process?: { env?: Record<string, string | undefined> };
	};
	return runtime.process?.env?.[name]?.trim();
}

function resolveSsrApiOrigin(): string {
	const raw = readServerEnv("PUBLIC_API_ORIGIN");
	if (!raw) {
		throw new PublicApiNetworkError(
			new Error("PUBLIC_API_ORIGIN is not configured for SSR"),
		);
	}
	let url: URL;
	try {
		url = new URL(raw);
	} catch (cause) {
		throw new PublicApiNetworkError(cause);
	}
	if (
		(url.protocol !== "https:" && url.protocol !== "http:") ||
		url.username ||
		url.password ||
		url.pathname !== "/" ||
		url.search ||
		url.hash
	) {
		throw new PublicApiNetworkError(
			new Error("PUBLIC_API_ORIGIN must be an absolute HTTP(S) origin"),
		);
	}
	if (url.protocol === "http:" && !LOCAL_HTTP_HOSTS.has(url.hostname)) {
		throw new PublicApiNetworkError(
			new Error("Non-local PUBLIC_API_ORIGIN must use HTTPS"),
		);
	}
	return url.origin;
}

function buildPublicUrl(path: string): string {
	if (!path.startsWith("/api/") || path.startsWith("//")) {
		throw new PublicApiProtocolError(
			new Error("Public API paths must start with /api/"),
		);
	}
	if (typeof window !== "undefined") {
		return path;
	}
	return new URL(path, resolveSsrApiOrigin()).toString();
}

export interface FetchPublicJsonOptions {
	signal?: AbortSignal;
	cache?: RequestCache;
	timeoutMs?: number;
}

/**
 * Credential-free GET helper for public, cacheable JSON endpoints.
 * Keeps browser default HTTP caching and uses deployment-configured
 * PUBLIC_API_ORIGIN during SSR with a bounded timeout.
 */
export async function fetchPublicJson(
	path: string,
	options: FetchPublicJsonOptions = {},
): Promise<unknown> {
	const url = buildPublicUrl(path);
	const isServer = typeof window === "undefined";
	let signal = options.signal;
	if (isServer) {
		const timeoutSignal = AbortSignal.timeout(
			options.timeoutMs ?? DEFAULT_SSR_TIMEOUT_MS,
		);
		signal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
	}

	let response: Response;
	try {
		response = await fetch(url, {
			method: "GET",
			credentials: "omit",
			...(options.cache ? { cache: options.cache } : {}),
			signal,
			headers: { Accept: "application/json" },
		});
	} catch (cause) {
		if (options.signal?.aborted) {
			throw cause;
		}
		throw new PublicApiNetworkError(cause);
	}

	if (response.status === 404) {
		throw new PublicApiNotFoundError(path);
	}
	if (!response.ok) {
		throw new PublicApiHttpError(response.status, path);
	}

	try {
		return await response.json();
	} catch (cause) {
		throw new PublicApiProtocolError(cause);
	}
}
