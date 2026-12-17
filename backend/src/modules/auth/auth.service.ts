import type {
	LoginBody,
	RegisterBody,
	SessionUser,
} from "../../contracts/auth.js";
import {
	ConflictError,
	ForbiddenError,
	LockedError,
	NotFoundError,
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
	sessionAuthToken: string;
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
	): Promise<{ user: SessionUser }> {
		// Only the four public roles may be self-declared at registration.
		if (!PUBLIC_SIGNUP_ROLES.includes(body.role as Role)) {
			throw new ForbiddenError("Role cannot be self-declared at registration");
		}

		const existingEmail = await this.repo.findByEmail(body.email);
		if (existingEmail) throw new ConflictError("Email already registered");
		const existingUsername = await this.repo.findByUsername(body.username);
		if (existingUsername)
			throw new ConflictError("Username already registered");

		const user = await this.repo.createRegister(body);
		await this.repo.logLoginEvent(user.id, body.email, "register", meta);
		return { user: toSessionUser(user) };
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
				meta,
				"unknown_user",
			);
			throw new UnauthorizedError("Invalid credentials");
		}
		if (user.status === "pending") {
			await this.repo.logLoginEvent(
				user.id,
				body.identifier,
				"login_failure",
				meta,
				"pending_account",
			);
			throw new ForbiddenError(
				"Account is pending email verification",
				"account_pending",
			);
		}
		if (user.status === "suspended") {
			await this.repo.logLoginEvent(
				user.id,
				body.identifier,
				"login_failure",
				meta,
				"suspended_account",
			);
			throw new LockedError(
				"Account is suspended and cannot log in",
				"account_suspended",
			);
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
				meta,
				"bad_password",
			);
			throw new UnauthorizedError("Invalid credentials");
		}

		if (user.isDeactivated) {
			const deactivatedAt = user.deactivatedDate?.getTime();
			if (deactivatedAt === undefined)
				throw new UnauthorizedError("Account deactivation date is missing");
			if (Date.now() - deactivatedAt >= 30 * 24 * 60 * 60 * 1000) {
				await this.repo.deleteExpiredUser(user.id);
				await this.repo.logLoginEvent(
					null,
					body.identifier,
					"login_failure",
					meta,
					"deactivated_expired",
				);
				throw new NotFoundError("Account does not exist", "account_not_found");
			}
			await this.repo.reactivate(user.id);
		}

		await this.repo.logLoginEvent(
			user.id,
			body.identifier,
			"login_success",
			meta,
		);
		await this.repo.touchLastLogin(user.id);

		const { token, authToken, maxAgeS } = await this.sessions.create(
			user.id,
			meta,
			body.rememberMe,
		);
		return {
			user: toSessionUser(user),
			sessionToken: token,
			sessionAuthToken: authToken,
			sessionMaxAgeS: maxAgeS,
		};
	}

	async logout(token: string): Promise<void> {
		await this.sessions.revoke(token);
	}

	async me(userId: string): Promise<SessionUser> {
		const user = await this.repo.findById(userId);
		if (!user) throw new UnauthorizedError();
		return toSessionUser(user);
	}
}
