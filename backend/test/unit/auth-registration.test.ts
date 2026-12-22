import { beforeEach, describe, expect, it, vi } from "vitest";
import type { RegisterBody } from "../../src/contracts/auth.js";
import { AuthRepository } from "../../src/modules/auth/auth.repository.js";
import { AuthService } from "../../src/modules/auth/auth.service.js";

const deps = vi.hoisted(() => ({
	hashPassword: vi.fn(),
	verifyPassword: vi.fn(),
}));

vi.mock("../../src/lib/password.js", () => ({
	hashPassword: deps.hashPassword,
	verifyPassword: deps.verifyPassword,
}));

const body: RegisterBody = {
	firstName: "Amina",
	lastName: "Demo",
	username: "amina_demo",
	email: "amina@example.com",
	password: "Correct-Horse-1",
	role: "user",
	locale: "bs",
	termsAccepted: true,
	termsVersion: "1",
};

const user = {
	id: "123e4567-e89b-42d3-a456-426614174000",
	username: body.username,
	email: body.email,
	firstName: body.firstName,
	lastName: body.lastName,
	role: body.role,
	locale: body.locale,
	avatarUrl: null,
};

function repository() {
	return {
		findByEmail: vi.fn().mockResolvedValue(null),
		findByUsername: vi.fn().mockResolvedValue(null),
		createRegister: vi.fn().mockResolvedValue({ user, rawToken: "raw-token" }),
		findByIdentifier: vi.fn(),
		logLoginEvent: vi.fn().mockResolvedValue(undefined),
		deleteExpiredUser: vi.fn().mockResolvedValue(undefined),
		reactivate: vi.fn().mockResolvedValue(undefined),
		touchLastLogin: vi.fn().mockResolvedValue(undefined),
	};
}

const sessions = { create: vi.fn(), revoke: vi.fn() } as never;

beforeEach(() => {
	deps.hashPassword.mockReset().mockResolvedValue("password-hash");
	deps.verifyPassword.mockReset();
});

describe("registration service", () => {
	it("returns not_required and sends no mail when verification is disabled", async () => {
		const repo = repository();
		const sendVerificationEmail = vi.fn();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: false,
			sendVerificationEmail,
		});
		await expect(service.register(body, {})).resolves.toMatchObject({
			verificationRequired: false,
			emailDelivery: "not_required",
		});
		expect(repo.createRegister).toHaveBeenCalledWith(body, false, {});
		expect(sendVerificationEmail).not.toHaveBeenCalled();
	});

	it("sends a localized verification link after creating a pending registration", async () => {
		const repo = repository();
		const sendVerificationEmail = vi.fn().mockResolvedValue(undefined);
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			publicUrl: "https://app.example.test",
			sendVerificationEmail,
		});
		await expect(
			service.register({ ...body, locale: "en", role: "student" }, {}),
		).resolves.toMatchObject({
			verificationRequired: true,
			emailDelivery: "sent",
		});
		expect(repo.createRegister).toHaveBeenCalledWith(
			{ ...body, locale: "en", role: "student" },
			true,
			{},
		);
		expect(sendVerificationEmail).toHaveBeenCalledWith(
			expect.objectContaining({
				locale: "en",
				verificationUrl:
					"https://app.example.test/en/verify-email?token=raw-token",
			}),
		);
	});

	it("rejects duplicate email before creating an account or sending mail", async () => {
		const repo = repository();
		repo.findByEmail.mockResolvedValue(user as never);
		const sendVerificationEmail = vi.fn();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			sendVerificationEmail,
		});
		await expect(service.register(body, {})).rejects.toMatchObject({
			statusCode: 409,
			code: "email_already_registered",
			details: { field: "email" },
		});
		expect(repo.createRegister).not.toHaveBeenCalled();
		expect(sendVerificationEmail).not.toHaveBeenCalled();
	});

	it("rejects duplicate username before creating an account or sending mail", async () => {
		const repo = repository();
		repo.findByUsername.mockResolvedValue(user as never);
		const sendVerificationEmail = vi.fn();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			sendVerificationEmail,
		});
		await expect(service.register(body, {})).rejects.toMatchObject({
			statusCode: 409,
			code: "username_already_registered",
			details: { field: "username" },
		});
		expect(repo.createRegister).not.toHaveBeenCalled();
		expect(sendVerificationEmail).not.toHaveBeenCalled();
	});

	it("does not send mail when a raced repository conflict rejects registration", async () => {
		const repo = repository();
		repo.createRegister.mockRejectedValue(
			Object.assign(new Error("duplicate"), {
				statusCode: 409,
				code: "email_already_registered",
				details: { field: "email" },
			}),
		);
		const sendVerificationEmail = vi.fn();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			sendVerificationEmail,
		});
		await expect(service.register(body, {})).rejects.toMatchObject({
			statusCode: 409,
			code: "email_already_registered",
		});
		expect(sendVerificationEmail).not.toHaveBeenCalled();
	});

	it("retains the account and reports failed mail delivery", async () => {
		const repo = repository();
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
			publicUrl: "https://app.example.test",
			sendVerificationEmail: vi
				.fn()
				.mockRejectedValue(new Error("private detail")),
		});
		await expect(service.register(body, {})).resolves.toMatchObject({
			verificationRequired: true,
			emailDelivery: "failed",
		});
		expect(repo.createRegister).toHaveBeenCalledOnce();
	});
});

describe("login service account-state disclosure", () => {
	const account = {
		...user,
		status: "pending",
		isDeactivated: false,
		deactivatedDate: null,
		userCredentials: { passwordHash: "hash" },
	};
	const loginBody = {
		identifier: body.email,
		password: body.password,
		rememberMe: false,
	};

	it("returns generic invalid credentials for a wrong password on a pending account", async () => {
		deps.verifyPassword.mockResolvedValue(false);
		const repo = repository();
		repo.findByIdentifier.mockResolvedValue(account);
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
		});
		await expect(service.login(loginBody, {})).rejects.toMatchObject({
			statusCode: 401,
			code: "invalid_credentials",
		});
	});

	it("returns account_pending only after verifying the password", async () => {
		deps.verifyPassword.mockResolvedValue(true);
		const repo = repository();
		repo.findByIdentifier.mockResolvedValue(account);
		const service = new AuthService(repo as never, sessions, {
			verificationEnabled: true,
		});
		await expect(service.login(loginBody, {})).rejects.toMatchObject({
			statusCode: 403,
			code: "account_pending",
		});
		expect(deps.verifyPassword).toHaveBeenCalledWith("hash", body.password);
	});

	it("allows a correct password on a pending account when verification is disabled", async () => {
		deps.verifyPassword.mockResolvedValue(true);
		const repo = repository();
		repo.findByIdentifier.mockResolvedValue(account);
		const sessionToken = "session-token";
		const service = new AuthService(
			repo as never,
			{
				create: vi.fn().mockResolvedValue({
					token: sessionToken,
					authToken: "auth-token",
					maxAgeS: 3600,
				}),
				revoke: vi.fn(),
			} as never,
			{ verificationEnabled: false },
		);
		await expect(service.login(loginBody, {})).resolves.toMatchObject({
			user: { id: user.id },
			sessionToken,
		});
		expect(repo.logLoginEvent).toHaveBeenCalledWith(
			user.id,
			body.email,
			"login_success",
			{},
		);
	});

	it("returns account_suspended only after verifying the password", async () => {
		deps.verifyPassword.mockResolvedValue(true);
		const repo = repository();
		repo.findByIdentifier.mockResolvedValue({
			...account,
			status: "suspended",
		});
		const service = new AuthService(repo as never, sessions);
		await expect(service.login(loginBody, {})).rejects.toMatchObject({
			statusCode: 423,
			code: "account_suspended",
		});
	});

	it("returns generic credentials for unknown users", async () => {
		const repo = repository();
		repo.findByIdentifier.mockResolvedValue(null);
		const service = new AuthService(repo as never, sessions);
		await expect(service.login(loginBody, {})).rejects.toMatchObject({
			statusCode: 401,
			code: "invalid_credentials",
		});
	});
});
