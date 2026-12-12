import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: "unit",
					include: ["test/unit/**/*.test.ts"],
					environment: "node",
				},
			},
			{
				extends: true,
				test: {
					name: "integration",
					include: ["test/integration/**/*.test.ts"],
					environment: "node",
					// Integration tests need a real Postgres test DB (DATABASE_URL_TEST).
					hookTimeout: 30_000,
				},
			},
		],
	},
});
