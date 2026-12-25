import { describe, expect, it, vi } from "vitest";
import { loadEnv } from "../../src/config/env.js";
import { createMailClient } from "../../src/lib/mail.js";

const base = {
	NODE_ENV: "test",
	DATABASE_URL: "postgresql://test:test@localhost:5432/test",
	REDIS_URL: "redis://localhost:6379",
};
const enabled = {
	...base,
	EMAIL_VERIFICATION_ENABLED: "true",
	APP_PUBLIC_URL: "http://localhost:8080",
	SMTP_HOST: "smtp.mail.test",
	SMTP_PORT: "587",
	SMTP_SECURE: "false",
	SMTP_USER: "mailer-user",
	SMTP_PASS: "mailer-password",
	SMTP_FROM: "KudaDalje <no-reply@kudadalje.test>",
};

describe("email verification configuration", () => {
	it("accepts disabled mode with placeholder SMTP values", () => {
		expect(loadEnv(base).EMAIL_VERIFICATION_ENABLED).toBe("false");
	});

	it.each([
		"SMTP_HOST",
		"SMTP_USER",
		"SMTP_PASS",
		"SMTP_FROM",
		"APP_PUBLIC_URL",
	])("requires %s when verification is enabled", (name) => {
		const missing = { ...enabled };
		delete missing[name as keyof typeof missing];
		expect(() => loadEnv(missing)).toThrow(name);
	});

	it.each(["SMTP_HOST", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"])(
		"rejects placeholder %s when enabled",
		(name) =>
			expect(() => loadEnv({ ...enabled, [name]: "replace-me" })).toThrow(name),
	);

	it.each([
		["EMAIL_VERIFICATION_ENABLED", "yes"],
		["SMTP_PORT", "65536"],
		["SMTP_SECURE", "1"],
		["SMTP_FROM", "not-an-email"],
		["APP_PUBLIC_URL", "https://user:pass@example.org"],
	])("rejects invalid %s", (name, value) => {
		expect(() => loadEnv({ ...enabled, [name]: value })).toThrow(name);
	});

	it("requires HTTPS in production and permits localhost HTTP elsewhere", () => {
		expect(() => loadEnv({ ...enabled, NODE_ENV: "production" })).toThrow(
			"APP_PUBLIC_URL",
		);
		expect(loadEnv(enabled).APP_PUBLIC_URL).toBe("http://localhost:8080");
	});
});

describe("verification mail client", () => {
	it.each([
		["bs", "Potvrdite svoju email adresu", "Link ističe za 24 sata."],
		["en", "Verify your email address", "This link expires in 24 hours."],
	] as const)(
		"sends %s copy with text and escaped HTML",
		async (locale, subject, expiry) => {
			const sendMail = vi.fn().mockResolvedValue(undefined);
			const makeTransport = vi.fn(() => ({ sendMail }));
			const client = createMailClient(loadEnv(enabled), makeTransport);
			const verificationUrl = 'https://example.test/verify?token=abc&next="x"';
			await client.sendVerificationEmail({
				to: "person@example.test",
				locale,
				verificationUrl,
			});
			const message = sendMail.mock.calls[0]?.[0];
			expect(message?.subject).toBe(subject);
			expect(message?.text).toContain(verificationUrl);
			expect(message?.text).toContain(expiry);
			expect(message?.html).toContain("&amp;next=&quot;x&quot;");
			expect(message?.html).toContain(expiry);
			expect(makeTransport).toHaveBeenCalledOnce();
		},
	);

	it("sanitizes transport failures and never constructs a transport while disabled", async () => {
		const makeTransport = vi.fn(() => ({
			sendMail: vi
				.fn()
				.mockRejectedValue(new Error("mailer-password token-secret")),
		}));
		const client = createMailClient(loadEnv(enabled), makeTransport);
		await expect(
			client.sendVerificationEmail({
				to: "person@example.test",
				locale: "en",
				verificationUrl: "https://example.test/token-secret",
			}),
		).rejects.toThrow("Verification email could not be sent");
		const disabledClient = createMailClient(loadEnv(base), makeTransport);
		await expect(
			disabledClient.sendVerificationEmail({
				to: "person@example.test",
				locale: "en",
				verificationUrl: "https://example.test/token-secret",
			}),
		).resolves.toBeUndefined();
		expect(makeTransport).toHaveBeenCalledOnce();
	});
});

describe("email change mail client", () => {
	it.each([
		[
			"bs",
			"Potvrdite novu email adresu",
			"Ako niste zatražili promjenu email adrese",
		],
		[
			"en",
			"Confirm your new email address",
			"If you did not request an email change",
		],
	] as const)(
		"sends %s email-change copy with text and escaped HTML",
		async (locale, subject, ignore) => {
			const sendMail = vi.fn().mockResolvedValue(undefined);
			const makeTransport = vi.fn(() => ({ sendMail }));
			const client = createMailClient(loadEnv(enabled), makeTransport);
			const verificationUrl = 'https://example.test/change?token=abc&next="x"';
			await client.sendEmailChangeVerification({
				to: "new@example.test",
				locale,
				verificationUrl,
			});
			const message = sendMail.mock.calls[0]?.[0];
			expect(message?.to).toBe("new@example.test");
			expect(message?.subject).toBe(subject);
			expect(message?.text).toContain(verificationUrl);
			expect(message?.text).toContain(ignore);
			expect(message?.text).not.toContain("registr");
			expect(message?.html).toContain("&amp;next=&quot;x&quot;");
		},
	);

	it("sanitizes transport failures and stays silent while disabled", async () => {
		const makeTransport = vi.fn(() => ({
			sendMail: vi
				.fn()
				.mockRejectedValue(new Error("mailer-password token-secret")),
		}));
		const message = {
			to: "new@example.test",
			locale: "en",
			verificationUrl: "https://example.test/token-secret",
		} as const;
		await expect(
			createMailClient(
				loadEnv(enabled),
				makeTransport,
			).sendEmailChangeVerification(message),
		).rejects.toThrow("Verification email could not be sent");
		const disabledTransport = vi.fn();
		await expect(
			createMailClient(
				loadEnv(base),
				disabledTransport,
			).sendEmailChangeVerification(message),
		).resolves.toBeUndefined();
		expect(disabledTransport).not.toHaveBeenCalled();
	});
});
