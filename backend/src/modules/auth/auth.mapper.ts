import type { SessionUser } from "../../contracts/auth.js";
import type { User } from "../../generated/prisma/client.js";
import { PUBLIC_SIGNUP_ROLES } from "../../lib/permissions.js";

export function toSessionUser(user: User): SessionUser {
	return {
		id: user.id,
		username: user.username,
		email: user.email,
		displayName: user.displayName,
		firstName: user.firstName,
		lastName: user.lastName,
		role: user.role as SessionUser["role"],
		locale: user.locale as SessionUser["locale"],
		avatarUrl: user.avatarUrl,
	};
}

export { PUBLIC_SIGNUP_ROLES };
