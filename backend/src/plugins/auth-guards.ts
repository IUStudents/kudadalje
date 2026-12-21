import fp from "fastify-plugin";
import { ForbiddenError, UnauthorizedError } from "../lib/errors.js";
import {
	type Capability,
	can,
	isAdmin,
	isModerator,
	isRole,
	type Role,
} from "../lib/permissions.js";
import { AuthRepository } from "../modules/auth/auth.repository.js";

declare module "fastify" {
	interface FastifyInstance {
		requireAuth: preHandlerHook;
		requireRole: (roles: readonly Role[]) => preHandlerHook;
		requireCapability: (capability: Capability) => preHandlerHook;
	}
}

type preHandlerHook = (
	req: import("fastify").FastifyRequest,
	reply: import("fastify").FastifyReply,
) => Promise<void>;

const sessionAccountInactive = () =>
	new UnauthorizedError("Authentication required", "session_account_inactive");

async function loadPrincipal(
	req: import("fastify").FastifyRequest,
): Promise<import("../modules/auth/auth.repository.js").Principal> {
	if (req.principal) return req.principal;
	if (!req.session) throw new UnauthorizedError();

	const principal = await new AuthRepository(
		req.server.prisma,
	).findPrincipalById(req.session.userId);
	const token = req.cookies[req.server.env.SESSION_COOKIE_NAME];
	const revoke = async () => {
		if (token) await req.server.sessions.revoke(token);
	};
	if (!principal || !isRole(principal.role)) {
		await revoke();
		throw sessionAccountInactive();
	}
	if (
		principal.isDeactivated ||
		principal.status === "suspended" ||
		(principal.status === "pending" &&
			req.server.env.EMAIL_VERIFICATION_ENABLED === "true") ||
		!(["active", "pending"] as const).includes(
			principal.status as "active" | "pending",
		)
	) {
		await revoke();
		throw sessionAccountInactive();
	}

	const loaded = {
		userId: principal.id,
		role: principal.role,
		status: principal.status,
		emailVerified: principal.emailVerified,
		isDeactivated: principal.isDeactivated,
	};
	req.principal = loaded;
	req.userRole = loaded.role;
	return loaded;
}

export const authGuardsPlugin = fp(async (app) => {
	const requireAuth: preHandlerHook = async (req) => {
		await loadPrincipal(req);
	};

	const requireRole = (roles: readonly Role[]): preHandlerHook => {
		return async (req) => {
			const principal = await loadPrincipal(req);
			if (!roles.includes(principal.role)) throw new ForbiddenError();
		};
	};

	const requireCapability = (capability: Capability): preHandlerHook => {
		return async (req) => {
			const principal = await loadPrincipal(req);
			if (!can(principal.role, capability)) throw new ForbiddenError();
		};
	};

	app.decorate("requireAuth", requireAuth);
	app.decorate("requireRole", requireRole);
	app.decorate("requireCapability", requireCapability);
});

export { isAdmin, isModerator };
