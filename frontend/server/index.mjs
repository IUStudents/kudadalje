/**
 * Node server for the TanStack Start build output.
 *
 * `npm run build` emits the SSR bundle to `dist/server/server.js` and the
 * client assets to `dist/client`. This adapter wires both to an HTTP listener:
 * `dist/client` is served first, everything else goes to Start's fetch handler
 * (which owns routing, SSR, and the `/health` route from `src/server.ts`).
 */
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { NodeRequest, sendNodeResponse } from "srvx/node";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const clientDir = join(rootDir, "dist", "client");
const serverEntryPath = join(rootDir, "dist", "server", "server.js");

const mime = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".avif": "image/avif",
	".ico": "image/x-icon",
	".ttf": "font/ttf",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".txt": "text/plain; charset=utf-8",
};

const { default: serverEntry } = await import(
	pathToFileURL(serverEntryPath).href
);

/** Resolves a URL path to a file inside `dist/client`, or null when absent. */
function resolveClientFile(pathname) {
	const decoded = decodeURIComponent(pathname);
	const relative = normalize(decoded).replace(/^([/\\]|\.\.[/\\])+/, "");
	if (relative === "") return null;
	const filePath = join(clientDir, relative);
	if (!filePath.startsWith(clientDir + sep)) return null;
	if (!existsSync(filePath) || !statSync(filePath).isFile()) return null;
	return filePath;
}

const server = createServer((req, res) => {
	void (async () => {
		const pathname = (req.url ?? "/").split("?")[0] ?? "/";
		const filePath = resolveClientFile(pathname);

		if (filePath !== null) {
			const ext = extname(filePath);
			res.writeHead(200, {
				"content-type": mime[ext] ?? "application/octet-stream",
				// Vite fingerprints every emitted asset, so they never change.
				"cache-control": "public, max-age=31536000, immutable",
			});
			createReadStream(filePath).pipe(res);
			return;
		}

		const webRes = await serverEntry.fetch(new NodeRequest({ req, res }));
		// Start streams HTML; identity keeps the dev-time encoding header honest.
		if (webRes.headers.get("content-type")?.startsWith("text/html")) {
			res.setHeader("content-encoding", "identity");
		}
		res.setHeaders(webRes.headers);
		res.writeHead(webRes.status, webRes.statusText);
		await sendNodeResponse(res, webRes);
	})().catch((error) => {
		console.error(error);
		if (!res.headersSent) {
			res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
		}
		res.end("Internal Server Error");
	});
});

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? "0.0.0.0";

server.listen(port, host, () => {
	console.log(`KudaDalje frontend listening on http://${host}:${port}`);
});

/**
 * Graceful shutdown: `docker stop` sends SIGTERM and kills the process after 10
 * seconds. Stop accepting connections, let in-flight SSR responses finish, then
 * exit. Without this the container is SIGKILLed mid-request on every deploy.
 */
let shuttingDown = false;
for (const signal of ["SIGTERM", "SIGINT"]) {
	process.on(signal, () => {
		if (shuttingDown) return;
		shuttingDown = true;
		console.log(`${signal} received, draining connections`);
		server.close(() => process.exit(0));
		server.closeIdleConnections();
		// Do not outlive Docker's own timeout; exit anyway if requests hang.
		setTimeout(() => process.exit(0), 8000).unref();
	});
}
