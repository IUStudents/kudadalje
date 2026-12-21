import { z } from "zod";

const envSchema = z.object({
	NODE_ENV: z
		.enum(["development", "test", "production"])
		.default("development"),
	HOST: z.string().default("0.0.0.0"),
	PORT: z.coerce.number().int().min(1).max(65535).default(3000),
	DATABASE_URL: z
		.string()
		.url()
		.refine(
			(v) => v.startsWith("postgresql://") || v.startsWith("postgres://"),
			{
				message: "DATABASE_URL must be a postgres connection string",
			},
		),
	DATABASE_URL_TEST: z.string().url().optional(),
	REDIS_URL: z.string().min(1),
	EMAIL_VERIFICATION_ENABLED: z.enum(["true", "false"]).default("true"),
	SESSION_COOKIE_NAME: z.string().min(1).default("sid"),
	// Only disable for explicit local HTTP development. Defaults to secure in production.
	SESSION_COOKIE_SECURE: z.enum(["true", "false"]).optional(),
	LOG_LEVEL: z
		.enum(["fatal", "error", "warn", "info", "debug", "trace"])
		.default("info"),
	// QA/LLM credentials stay server-side only; never exposed to the client.
	QA_MODEL_API_KEY: z.string().optional(),
	QA_MODEL_BASE_URL: z.string().url().optional(),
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
	return parsed.data;
}
