import fp from "fastify-plugin";
import { ForbiddenError, UnauthorizedError } from "../lib/errors.js";
import {
	type Capability,
	can,
	isAdmin,
	isModerator,
	type Role,
} from "../lib/permissions.js";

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

function resolveRole(req: import("fastify").FastifyRequest): Role | null {
	const session = req.session;
	if (!session) return null;
	// Role is stored on the user row; loaded per request by the auth module.
	// Fallback keeps guards safe when the decorator was not populated.
	const role = (req as ImportFastifyRequest).userRole;
	return role ?? null;
}

type ImportFastifyRequest = import("fastify").FastifyRequest & {
	userRole?: Role;
};

export const authGuardsPlugin = fp(async (app) => {
	const requireAuth: preHandlerHook = async (req) => {
		if (!req.session) throw new UnauthorizedError();
	};

	const requireRole = (roles: readonly Role[]): preHandlerHook => {
		return async (req) => {
			if (!req.session) throw new UnauthorizedError();
			const role = resolveRole(req);
			if (!role || !roles.includes(role)) throw new ForbiddenError();
		};
	};

	const requireCapability = (capability: Capability): preHandlerHook => {
		return async (req) => {
			if (!req.session) throw new UnauthorizedError();
			const role = resolveRole(req);
			if (!role || !can(role, capability)) throw new ForbiddenError();
		};
	};

	app.decorate("requireAuth", requireAuth);
	app.decorate("requireRole", requireRole);
	app.decorate("requireCapability", requireCapability);
});

export { isAdmin, isModerator };
