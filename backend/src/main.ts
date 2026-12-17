import "dotenv/config";
import { buildApp } from "./app.js";

try {
	const app = await buildApp();
	let closing = false;
	const shutdown = async (signal: NodeJS.Signals) => {
		if (closing) return;
		closing = true;
		app.log.info({ signal }, "shutting down");
		const deadline = setTimeout(() => process.exit(1), 10_000);
		deadline.unref();
		try {
			await app.close();
		} catch (err) {
			app.log.error({ err }, "shutdown failed");
			process.exitCode = 1;
		} finally {
			clearTimeout(deadline);
		}
	};
	process.once("SIGTERM", shutdown);
	process.once("SIGINT", shutdown);
	try {
		await app.listen({ host: app.env.HOST, port: app.env.PORT });
	} catch (err) {
		app.log.error({ err }, "listen failed");
		await app.close();
		process.exitCode = 1;
	}
} catch (err) {
	console.error("Backend startup failed:", err);
	process.exitCode = 1;
}
