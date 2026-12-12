import type {
	LoginBody,
	RegisterBody,
	SessionUser,
} from "../../contracts/auth.js";
import {
	ConflictError,
	ForbiddenError,
	UnauthorizedError,
} from "../../lib/errors.js";
import { verifyPassword } from "../../lib/password.js";
import { PUBLIC_SIGNUP_ROLES, type Role } from "../../lib/permissions.js";
import type { SessionStore } from "../../lib/session-store.js";
import { toSessionUser } from "./auth.mapper.js";
import type { AuthRepository, UserWithCredentials } from "./auth.repository.js";

export interface AuthResult {
	user: SessionUser;
	sessionToken: string;
	sessionMaxAgeS: number;
}

/** Business rules for auth. Session create/revoke lives here, not in routes. */
export class AuthService {
	constructor(
		private repo: AuthRepository,
		private sessions: SessionStore,
	) {}

	async register(
		body: RegisterBody,
		meta: { ip?: string; ua?: string },
	): Promise<AuthResult> {
		// Only the four public roles may be self-declared at registration.
		if (!PUBLIC_SIGNUP_ROLES.includes(body.role as Role)) {
			throw new ForbiddenError("Role cannot be self-declared at registration");
		}

		const existing = await this.repo.findByEmail(body.email);
		if (existing) throw new ConflictError("Email already registered");

		const user = await this.repo.createRegister(body);
		const { token, maxAgeS } = await this.sessions.create(user.id, meta);
		return {
			user: toSessionUser(user),
			sessionToken: token,
			sessionMaxAgeS: maxAgeS,
		};
	}

	async login(
		body: LoginBody,
		meta: { ip?: string; ua?: string },
	): Promise<AuthResult> {
		const user = (await this.repo.findByIdentifier(
			body.identifier,
		)) as UserWithCredentials | null;

		if (!user?.userCredentials) {
			await this.repo.logLoginEvent(
				null,
				body.identifier,
				"login_failure",
				"unknown_user",
			);
			throw new UnauthorizedError("Invalid credentials");
		}
		if (user.status !== "active") {
			await this.repo.logLoginEvent(
				user.id,
				body.identifier,
				"login_failure",
				"account_disabled",
			);
			throw new ForbiddenError("Account is not active");
		}

		const ok = await verifyPassword(
			user.userCredentials.passwordHash,
			body.password,
		);
		if (!ok) {
			await this.repo.logLoginEvent(
				user.id,
				body.identifier,
				"login_failure",
				"bad_password",
			);
			throw new UnauthorizedError("Invalid credentials");
		}

		await this.repo.logLoginEvent(user.id, body.identifier, "login_success");
		await this.repo.touchLastLogin(user.id);

		// Fresh session on login (prevents fixation).
		const { token, maxAgeS } = await this.sessions.create(user.id, meta);
		return {
			user: toSessionUser(user),
			sessionToken: token,
			sessionMaxAgeS: maxAgeS,
		};
	}

	async logout(token: string): Promise<void> {
		await this.sessions.revoke(token);
	}

	async me(userId: string): Promise<SessionUser> {
		const user = await this.repo.findByIdentifier(userId);
		if (!user) throw new UnauthorizedError();
		return toSessionUser(user);
	}
}
