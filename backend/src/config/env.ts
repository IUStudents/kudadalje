import { z } from "zod";

const strictBoolean = z.enum(["true", "false"]);
const optionalTrimmedString = z
	.string()
	.transform((value) => {
		const trimmed = value.trim();
		return trimmed.length > 0 ? trimmed : undefined;
	})
	.optional();
const cloudflareZoneIdPattern = /^[a-f0-9]{32}$/i;
const placeholderMarkers = [
	"example.com",
	"replace-me",
	"changeme",
	"placeholder",
];
const validFromAddress = z
	.string()
	.trim()
	.refine((value) => {
		const address = value.match(/^(?:[^<>]+\s)?<([^<>]+)>$/)?.[1] ?? value;
		return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address);
	}, "must be an email address or display-name/address format");

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
	HOST: z.string().default("0.0.0.0"),
	PORT: z.coerce.number().int().min(1).max(65535).default(3000),
	DATABASE_URL: z
		.url()
		.refine(
			(v) => v.startsWith("postgresql://") || v.startsWith("postgres://"),
			{
				message: "DATABASE_URL must be a postgres connection string",
			},
		),
	DATABASE_URL_TEST: z.url().optional(),
	REDIS_URL: z.string().min(1),
	PUBLIC_CATALOG_CACHE_ENABLED: strictBoolean.default("false"),
	PUBLIC_FORUM_CACHE_ENABLED: strictBoolean.default("false"),
	PUBLIC_API_ORIGIN: optionalTrimmedString,
	CLOUDFLARE_ZONE_ID: optionalTrimmedString,
	CLOUDFLARE_CACHE_PURGE_TOKEN: optionalTrimmedString,
	EMAIL_VERIFICATION_ENABLED: strictBoolean.default("false"),
	APP_PUBLIC_URL: z.string().optional(),
	SMTP_HOST: z.string().optional(),
	SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
	SMTP_SECURE: strictBoolean.default("false"),
	SMTP_USER: z.string().optional(),
	SMTP_PASS: z.string().optional(),
	SMTP_FROM: z.string().optional(),
	SESSION_COOKIE_NAME: z.string().min(1).default("sid"),
	// Only disable for explicit local HTTP development. Defaults to secure in production.
	SESSION_COOKIE_SECURE: z.enum(["true", "false"]).optional(),
	LOG_LEVEL: z
		.enum(["fatal", "error", "warn", "info", "debug", "trace"])
		.default("info"),
	// QA/LLM credentials stay server-side only; never exposed to the client.
	QA_MODEL_API_KEY: z.string().optional(),
	QA_MODEL_BASE_URL: z.url().optional(),
});

export type Env = z.infer<typeof envSchema>;

/** Read and validate process.env. Fails fast on bad configuration. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
	const parsed = envSchema.safeParse(source);
	if (!parsed.success) {
		const issues = parsed.error.issues
			.map((i) => `${i.path.join(".")}: ${i.message}`)
			.join("; ");
		throw new Error(`Invalid environment: ${issues}`);
	}
	const env = parsed.data;
	if (env.EMAIL_VERIFICATION_ENABLED === "true") {
		const required = [
			"SMTP_HOST",
			"SMTP_USER",
			"SMTP_PASS",
			"SMTP_FROM",
			"APP_PUBLIC_URL",
		] as const;
		const errors: string[] = [];
		for (const name of required) {
			const value = env[name];
			if (!value?.trim()) {
				errors.push(`${name}: required when email verification is enabled`);
			} else if (
				[
					"SMTP_HOST",
					"SMTP_USER",
					"SMTP_PASS",
					"SMTP_FROM",
					"APP_PUBLIC_URL",
				].includes(name) &&
				placeholderMarkers.some((marker) =>
					value.toLowerCase().includes(marker),
				)
			) {
				errors.push(
					`${name}: placeholder value is not allowed when email verification is enabled`,
				);
			}
		}
		if (env.APP_PUBLIC_URL?.trim()) {
			try {
				const url = new URL(env.APP_PUBLIC_URL);
				if (
					!["http:", "https:"].includes(url.protocol) ||
					url.username ||
					url.password
				) {
					errors.push(
						"APP_PUBLIC_URL: must be an absolute HTTP(S) URL without credentials",
					);
				} else if (env.NODE_ENV === "production" && url.protocol !== "https:") {
					errors.push(
						"APP_PUBLIC_URL: must use HTTPS in production when email verification is enabled",
					);
				}
			} catch {
				errors.push(
					"APP_PUBLIC_URL: must be an absolute HTTP(S) URL without credentials",
				);
			}
		}
		if (env.SMTP_FROM && !validFromAddress.safeParse(env.SMTP_FROM).success) {
			errors.push(
				"SMTP_FROM: must be an email address or display-name/address format",
			);
		}
		if (errors.length)
			throw new Error(`Invalid environment: ${errors.join("; ")}`);
	} else if (env.APP_PUBLIC_URL?.trim()) {
		try {
			const url = new URL(env.APP_PUBLIC_URL);
			if (
				!["http:", "https:"].includes(url.protocol) ||
				url.username ||
				url.password
			) {
				throw new Error();
			}
		} catch {
			throw new Error(
				"Invalid environment: APP_PUBLIC_URL must be an absolute HTTP(S) URL without credentials",
			);
		}
	}

	const cacheEnabled =
		env.PUBLIC_CATALOG_CACHE_ENABLED === "true" ||
		env.PUBLIC_FORUM_CACHE_ENABLED === "true";
	const cacheErrors: string[] = [];

	const validateOrigin = (raw: string, requireHttps: boolean) => {
		try {
			const url = new URL(raw);
			const validProtocol = requireHttps
				? url.protocol === "https:"
				: url.protocol === "http:" || url.protocol === "https:";
			if (
				!validProtocol ||
				url.username ||
				url.password ||
				url.pathname !== "/" ||
				url.search ||
				url.hash
			) {
				cacheErrors.push(
					requireHttps
						? "PUBLIC_API_ORIGIN: must be an absolute HTTPS origin without credentials, path, query, or fragment"
						: "PUBLIC_API_ORIGIN: must be an absolute HTTP(S) origin without credentials, path, query, or fragment",
				);
			}
		} catch {
			cacheErrors.push(
				requireHttps
					? "PUBLIC_API_ORIGIN: must be an absolute HTTPS origin without credentials, path, query, or fragment"
					: "PUBLIC_API_ORIGIN: must be an absolute HTTP(S) origin without credentials, path, query, or fragment",
			);
		}
	};

	if (cacheEnabled && env.NODE_ENV !== "test") {
		if (!env.PUBLIC_API_ORIGIN) {
			cacheErrors.push(
				"PUBLIC_API_ORIGIN: required when public caching is enabled",
			);
		} else {
			if (
				placeholderMarkers.some((marker) =>
					env.PUBLIC_API_ORIGIN?.toLowerCase().includes(marker),
				)
			) {
				cacheErrors.push(
					"PUBLIC_API_ORIGIN: placeholder value is not allowed when public caching is enabled",
				);
			}
			validateOrigin(env.PUBLIC_API_ORIGIN, true);
		}

		if (!env.CLOUDFLARE_ZONE_ID) {
			cacheErrors.push(
				"CLOUDFLARE_ZONE_ID: required when public caching is enabled",
			);
		} else if (
			!cloudflareZoneIdPattern.test(env.CLOUDFLARE_ZONE_ID) ||
			placeholderMarkers.some((marker) =>
				env.CLOUDFLARE_ZONE_ID?.toLowerCase().includes(marker),
			)
		) {
			cacheErrors.push(
				"CLOUDFLARE_ZONE_ID: must be a 32-character hexadecimal Cloudflare zone ID",
			);
		}

		if (!env.CLOUDFLARE_CACHE_PURGE_TOKEN) {
			cacheErrors.push(
				"CLOUDFLARE_CACHE_PURGE_TOKEN: required when public caching is enabled",
			);
		} else if (
			env.CLOUDFLARE_CACHE_PURGE_TOKEN.length < 16 ||
			/\s/.test(env.CLOUDFLARE_CACHE_PURGE_TOKEN) ||
			placeholderMarkers.some((marker) =>
				env.CLOUDFLARE_CACHE_PURGE_TOKEN?.toLowerCase().includes(marker),
			)
		) {
			cacheErrors.push(
				"CLOUDFLARE_CACHE_PURGE_TOKEN: must be a valid non-placeholder API token",
			);
		}
	} else {
		if (env.PUBLIC_API_ORIGIN) {
			validateOrigin(env.PUBLIC_API_ORIGIN, false);
		}
		if (
			env.CLOUDFLARE_ZONE_ID &&
			!cloudflareZoneIdPattern.test(env.CLOUDFLARE_ZONE_ID)
		) {
			cacheErrors.push(
				"CLOUDFLARE_ZONE_ID: must be a 32-character hexadecimal Cloudflare zone ID",
			);
		}
		if (
			env.CLOUDFLARE_CACHE_PURGE_TOKEN &&
			/\s/.test(env.CLOUDFLARE_CACHE_PURGE_TOKEN)
		) {
			cacheErrors.push(
				"CLOUDFLARE_CACHE_PURGE_TOKEN: must not contain whitespace",
			);
		}
	}

	if (cacheErrors.length > 0) {
		throw new Error(`Invalid environment: ${cacheErrors.join("; ")}`);
	}
	return env;
}
