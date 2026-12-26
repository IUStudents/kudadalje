import nodemailer from "nodemailer";
import type { Env } from "../config/env.js";

export type VerificationEmail = {
	to: string;
	locale: "bs" | "en";
	verificationUrl: string;
};

export type MailTransport = {
	sendMail(message: {
		from: string;
		to: string;
		subject: string;
		text: string;
		html: string;
	}): Promise<unknown>;
};

export class MailDeliveryError extends Error {
	constructor() {
		super("Verification email could not be sent");
		this.name = "MailDeliveryError";
	}
}

function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (character) => {
		switch (character) {
			case "&":
				return "&amp;";
			case "<":
				return "&lt;";
			case ">":
				return "&gt;";
			case '"':
				return "&quot;";
			default:
				return "&#39;";
		}
	});
}

type MailCopy = {
	subject: string;
	text: string;
	heading: string;
	body: string;
	button: string;
	footer: string;
};

export function createMailClient(
	env: Env,
	makeTransport: (options: {
		host: string;
		port: number;
		secure: boolean;
		auth: { user: string; pass: string };
		connectionTimeout: number;
		greetingTimeout: number;
		socketTimeout: number;
	}) => MailTransport = (options) => nodemailer.createTransport(options),
) {
	let transport: MailTransport | undefined;

	async function deliver(
		{ to, verificationUrl }: { to: string; verificationUrl: string },
		copy: MailCopy,
	) {
		if (env.EMAIL_VERIFICATION_ENABLED !== "true") return;
		try {
			const host = env.SMTP_HOST;
			const user = env.SMTP_USER;
			const pass = env.SMTP_PASS;
			const from = env.SMTP_FROM;
			if (!host || !user || !pass || !from) {
				throw new Error("SMTP configuration is incomplete");
			}
			if (!transport) {
				transport = makeTransport({
					host,
					port: env.SMTP_PORT,
					secure: env.SMTP_SECURE === "true",
					auth: { user, pass },
					connectionTimeout: 10_000,
					greetingTimeout: 10_000,
					socketTimeout: 10_000,
				});
			}
			const link = escapeHtml(verificationUrl);
			await transport.sendMail({
				from,
				to,
				subject: copy.subject,
				text: copy.text,
				html: `<h1>${copy.heading}</h1><p>${copy.body}</p><p><a href="${link}">${copy.button}</a></p><p>${copy.footer}</p>`,
			});
		} catch {
			throw new MailDeliveryError();
		}
	}

	return {
		async sendVerificationEmail({
			to,
			locale,
			verificationUrl,
		}: VerificationEmail) {
			const copy: MailCopy =
				locale === "bs"
					? {
							subject: "Potvrdite svoju email adresu",
							text: `Da biste potvrdili svoju email adresu, otvorite ovaj link:\n${verificationUrl}\n\nLink ističe za 24 sata. Ako se niste registrovali, zanemarite ovu poruku.`,
							heading: "Potvrdite svoju email adresu",
							body: "Kliknite na dugme ispod da potvrdite svoju email adresu.",
							button: "Potvrdi email",
							footer:
								"Link ističe za 24 sata. Ako se niste registrovali, zanemarite ovu poruku.",
						}
					: {
							subject: "Verify your email address",
							text: `To verify your email address, open this link:\n${verificationUrl}\n\nThis link expires in 24 hours. If you did not register, you can ignore this message.`,
							heading: "Verify your email address",
							body: "Click the button below to verify your email address.",
							button: "Verify email",
							footer:
								"This link expires in 24 hours. If you did not register, you can ignore this message.",
						};
			await deliver({ to, verificationUrl }, copy);
		},
		async sendEmailChangeVerification({
			to,
			locale,
			verificationUrl,
		}: VerificationEmail) {
			const copy: MailCopy =
				locale === "bs"
					? {
							subject: "Potvrdite novu email adresu",
							text: `Da biste potvrdili novu email adresu na svom KudaDalje računu, otvorite ovaj link:\n${verificationUrl}\n\nLink ističe za 24 sata. Ako niste zatražili promjenu email adrese, zanemarite ovu poruku.`,
							heading: "Potvrdite novu email adresu",
							body: "Kliknite na dugme ispod da potvrdite promjenu email adrese na svom KudaDalje računu.",
							button: "Potvrdi novi email",
							footer:
								"Link ističe za 24 sata. Ako niste zatražili promjenu email adrese, zanemarite ovu poruku.",
						}
					: {
							subject: "Confirm your new email address",
							text: `To confirm the new email address for your KudaDalje account, open this link:\n${verificationUrl}\n\nThis link expires in 24 hours. If you did not request an email change, you can ignore this message.`,
							heading: "Confirm your new email address",
							body: "Click the button below to confirm the new email address for your KudaDalje account.",
							button: "Confirm new email",
							footer:
								"This link expires in 24 hours. If you did not request an email change, you can ignore this message.",
						};
			await deliver({ to, verificationUrl }, copy);
		},
	};
}
