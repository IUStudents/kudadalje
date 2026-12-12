import "fastify";
import type { Redis } from "ioredis";
import type { PrismaClient } from "../generated/prisma/client.js";
import type { Role } from "../lib/permissions.js";
import type { SessionData } from "../lib/session-store.js";

declare module "fastify" {
	interface FastifyInstance {
		prisma: PrismaClient;
		redis: Redis;
		sessions: import("../lib/session-store.js").SessionStore;
		requireAuth: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
		requireRole: (
			roles: readonly Role[],
		) => (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
		requireCapability: (
			capability: import("../lib/permissions.js").Capability,
		) => (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
		env: import("../config/env.js").Env;
	}

	interface FastifyRequest {
		session: SessionData | null;
		userRole?: Role;
	}

	interface FastifyReply {
		setSessionCookie: (token: string, maxAgeS: number) => void;
	}
}
