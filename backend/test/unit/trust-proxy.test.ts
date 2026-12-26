import Fastify from "fastify";
import { describe, expect, it } from "vitest";

describe("Fastify loopback/uniquelocal trustProxy policy", () => {
	it("resolves forwarded client IP from loopback and ignores spoofed leftmost hops", async () => {
		const app = Fastify({ trustProxy: ["loopback", "uniquelocal"] });
		app.get("/ip", async (req) => ({ ip: req.ip, ips: req.ips }));
		await app.ready();
		try {
			const direct = await app.inject({
				url: "/ip",
				remoteAddress: "127.0.0.1",
			});
			expect(direct.json().ip).toBe("127.0.0.1");

			const viaHostCaddy = await app.inject({
				url: "/ip",
				remoteAddress: "127.0.0.1",
				headers: { "x-forwarded-for": "198.51.100.10" },
			});
			expect(viaHostCaddy.json().ip).toBe("198.51.100.10");

			const viaDockerBridge = await app.inject({
				url: "/ip",
				remoteAddress: "172.18.0.1",
				headers: { "x-forwarded-for": "203.0.113.42" },
			});
			expect(viaDockerBridge.json().ip).toBe("203.0.113.42");

			const spoofedLeftmost = await app.inject({
				url: "/ip",
				remoteAddress: "127.0.0.1",
				headers: { "x-forwarded-for": "1.2.3.4, 203.0.113.99" },
			});
			expect(spoofedLeftmost.json().ip).toBe("203.0.113.99");

			const untrustedPeer = await app.inject({
				url: "/ip",
				remoteAddress: "198.51.100.50",
				headers: { "x-forwarded-for": "203.0.113.7" },
			});
			expect(untrustedPeer.json().ip).toBe("198.51.100.50");
		} finally {
			await app.close();
		}
	});
});
