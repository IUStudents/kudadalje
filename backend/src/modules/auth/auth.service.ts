import { createHash } from "node:crypto";
import type {
	LoginBody,
	RegisterBody,
	RegisterResponse,
	ResendVerificationBody,
	SessionUser,
	VerifyEmailBody,
} from "../../contracts/auth.js";
import {
	BadRequestError,
	ConflictError,
	ForbiddenError,
	LockedError,
	UnauthorizedError,
} from "../../lib/errors.js";
import type { VerificationEmail } from "../../lib/mail.js";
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
		private options: {
			verificationEnabled?: boolean;
			publicUrl?: string;
			sendVerificationEmail?: (message: VerificationEmail) => Promise<void>;
			logMailFailure?: () => void;
		} = {},
	) {}

	async register(
		body: RegisterBody,
		meta: { ip?: string; ua?: string },
	): Promise<RegisterResponse> {
		if (!PUBLIC_SIGNUP_ROLES.includes(body.role as Role)) {
			throw new ForbiddenError(
				"Role cannot be self-declared at registration",
				"invalid_registration_role",
			);
		}

		if (await this.repo.findByEmail(body.email)) {
			throw new ConflictError("Email already registered", {
				code: "email_already_registered",
				field: "email",
			});
		}
		if (await this.repo.findByUsername(body.username)) {
			throw new ConflictError("Username already registered", {
				code: "username_already_registered",
				field: "username",
			});
		}

		const verificationEnabled = this.options.verificationEnabled ?? false;
		const { user, rawToken } = await this.repo.createRegister(
			body,
			verificationEnabled,
			meta,
		);
		let emailDelivery: RegisterResponse["emailDelivery"] = "not_required";
		if (verificationEnabled) {
			const publicUrl = this.options.publicUrl;
			const send = this.options.sendVerificationEmail;
			const path =
				body.locale === "en"
					? "/en/signup/verification"
					: "/signup/verification";
			const verificationUrl = new URL(path, publicUrl ?? "").toString();
			const link = `${verificationUrl}?token=${encodeURIComponent(rawToken ?? "")}`;
			try {
				if (!publicUrl || !send || !rawToken) throw new Error();
				await send({
					to: body.email,
					locale: body.locale,
					verificationUrl: link,
				});
				emailDelivery = "sent";
			} catch {
				this.options.logMailFailure?.();
				emailDelivery = "failed";
			}
		}
		return {
			user: toSessionUser(user),
			verificationRequired: verificationEnabled,
			emailDelivery,
		};
	}

	async verifyEmail(body: VerifyEmailBody): Promise<{ verified: true }> {
		if (!/^[A-Za-z0-9_-]{43}$/.test(body.token)) {
			throw new BadRequestError(
				"Verification link is invalid or expired",
				"verification_token_invalid_or_expired",
			);
		}
		const tokenHash = createHash("sha256").update(body.token).digest("hex");
		if (!(await this.repo.verifyEmailToken(tokenHash))) {
			throw new BadRequestError(
				"Verification link is invalid or expired",
				"verification_token_invalid_or_expired",
			);
		}
		return { verified: true };
	}

	async resendVerification(
		body: ResendVerificationBody,
	): Promise<{ accepted: true }> {
		if (!this.options.verificationEnabled) return { accepted: true };
		const user = await this.repo.findResendCandidate(
			body.email.trim().toLowerCase(),
		);
		if (user?.status !== "pending" || user.emailVerified || user.isDeactivated)
			return { accepted: true };
		const rawToken = await this.repo.createResendToken(user.id);
		if (!rawToken) return { accepted: true };
		try {
			const publicUrl = this.options.publicUrl;
			const send = this.options.sendVerificationEmail;
			if (!publicUrl || !send) throw new Error();
			const path =
				user.locale === "en"
					? "/en/signup/verification"
					: "/signup/verification";
			await send({
				to: user.email,
				locale: user.locale === "en" ? "en" : "bs",
				verificationUrl: `${new URL(path, publicUrl).toString()}?token=${encodeURIComponent(rawToken)}`,
			});
		} catch {
			this.options.logMailFailure?.();
		}
		return { accepted: true };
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
			throw new UnauthorizedError("Invalid credentials", "invalid_credentials");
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
			throw new UnauthorizedError("Invalid credentials", "invalid_credentials");
		}

		if (
			user.status === "pending" &&
			this.options.verificationEnabled === true
		) {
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

		if (user.isDeactivated) {
			const deactivatedAt = user.deactivatedDate?.getTime();
			if (deactivatedAt === undefined) {
				await this.repo.logLoginEvent(
					null,
					body.identifier,
					"login_failure",
					meta,
					"deactivated_expired",
				);
				throw new UnauthorizedError(
					"Invalid credentials",
					"invalid_credentials",
				);
			}
			if (Date.now() - deactivatedAt >= 30 * 24 * 60 * 60 * 1000) {
				await this.repo.deleteExpiredUser(user.id);
				await this.repo.logLoginEvent(
					null,
					body.identifier,
					"login_failure",
					meta,
					"deactivated_expired",
				);
				throw new UnauthorizedError(
					"Invalid credentials",
					"invalid_credentials",
				);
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
