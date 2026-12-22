import { createHash, randomBytes } from "node:crypto";
import { v7 as uuidv7 } from "uuid";
import type { RegisterBody } from "../../contracts/auth.js";
import type {
	PrismaClient,
	User,
	UserCredential,
} from "../../generated/prisma/client.js";
import { Prisma } from "../../generated/prisma/client.js";
import { ConflictError, InternalError } from "../../lib/errors.js";
import { hashPassword } from "../../lib/password.js";
import type { Role } from "../../lib/permissions.js";

export interface Principal {
	userId: string;
	role: Role;
	status: string;
	emailVerified: boolean;
	isDeactivated: boolean;
}

export interface UserWithCredentials extends User {
	userCredentials: UserCredential | null;
}

/** The only place that touches Prisma for the auth module. */
export class AuthRepository {
	constructor(private prisma: PrismaClient) {}

	async findByIdentifier(
		identifier: string,
	): Promise<UserWithCredentials | null> {
		return this.prisma.user.findFirst({
			where: {
				OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
			},
			include: { userCredentials: true },
		});
	}

	async findByEmail(email: string): Promise<User | null> {
		return this.prisma.user.findUnique({
			where: { email: email.trim().toLowerCase() },
		});
	}

	async findByUsername(username: string): Promise<User | null> {
		return this.prisma.user.findUnique({
			where: { username: username.trim() },
		});
	}

	async findById(userId: string): Promise<User | null> {
		return this.prisma.user.findUnique({ where: { id: userId } });
	}

	async findPrincipalById(userId: string): Promise<{
		id: string;
		role: string;
		status: string;
		emailVerified: boolean;
		isDeactivated: boolean;
	} | null> {
		return this.prisma.user.findUnique({
			where: { id: userId },
			select: {
				id: true,
				role: true,
				status: true,
				emailVerified: true,
				isDeactivated: true,
			},
		});
	}

	async createRegister(
		body: RegisterBody,
		verificationEnabled: boolean,
		meta: { ip?: string; ua?: string },
	): Promise<{ user: User; rawToken: string | null }> {
		const passwordHash = await hashPassword(body.password);
		const rawToken = verificationEnabled
			? randomBytes(32).toString("base64url")
			: null;
		const tokenHash = rawToken
			? createHash("sha256").update(rawToken).digest("hex")
			: null;
		try {
			return await this.prisma.$transaction(async (tx) => {
				const user = await tx.user.create({
					data: {
						id: uuidv7(),
						username: body.username,
						email: body.email,
						firstName: body.firstName,
						lastName: body.lastName,
						displayName: `${body.firstName} ${body.lastName}`,
						role: body.role,
						locale: body.locale,
						status: verificationEnabled ? "pending" : "active",
						emailVerified: false,
						termsAcceptedAt: new Date(),
						termsVersion: body.termsVersion,
						userCredentials: { create: { passwordHash } },
					},
				});
				if (tokenHash) {
					await tx.emailVerificationToken.create({
						data: {
							userId: user.id,
							tokenHash,
							expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
						},
					});
				}
				const ua = meta.ua ?? "";
				await tx.loginEvent.create({
					data: {
						userId: user.id,
						attemptedIdentifier: body.email,
						eventType: "register",
						ip: meta.ip ?? null,
						userAgent: meta.ua ?? null,
						browser: /Edg\//.test(ua)
							? "Edge"
							: /Firefox\//.test(ua)
								? "Firefox"
								: /Chrome\//.test(ua)
									? "Chrome"
									: /Safari\//.test(ua)
										? "Safari"
										: null,
						os: /Windows/.test(ua)
							? "Windows"
							: /Android/.test(ua)
								? "Android"
								: /iPhone|iPad|iOS/.test(ua)
									? "iOS"
									: /Mac OS/.test(ua)
										? "macOS"
										: /Linux/.test(ua)
											? "Linux"
											: null,
						deviceType: /iPad|Tablet/.test(ua)
							? "tablet"
							: /Mobile|iPhone|Android/.test(ua)
								? "mobile"
								: ua
									? "desktop"
									: null,
					},
				});
				return { user, rawToken };
			});
		} catch (err) {
			if (
				err instanceof Prisma.PrismaClientKnownRequestError &&
				err.code === "P2002"
			) {
				const target = String(err.meta?.target ?? "");
				if (target.includes("email")) {
					throw new ConflictError("Email already registered", {
						code: "email_already_registered",
						field: "email",
					});
				}
				if (target.includes("username")) {
					throw new ConflictError("Username already registered", {
						code: "username_already_registered",
						field: "username",
					});
				}
			}
			if (err instanceof ConflictError) throw err;
			throw new InternalError("Registration could not be completed");
		}
	}

	async verifyEmailToken(
		tokenHash: string,
		now = new Date(),
	): Promise<boolean> {
		return this.prisma.$transaction(async (tx) => {
			const claimed = await tx.emailVerificationToken.updateMany({
				where: {
					tokenHash,
					consumedAt: null,
					invalidatedAt: null,
					expiresAt: { gt: now },
				},
				data: { consumedAt: now },
			});
			if (claimed.count !== 1) return false;
			const token = await tx.emailVerificationToken.findUnique({
				where: { tokenHash },
				select: { userId: true },
			});
			if (!token) return false;
			const changed = await tx.user.updateMany({
				where: { id: token.userId },
				data: { emailVerified: true },
			});
			if (changed.count !== 1) throw new Error("Verification user disappeared");
			await tx.user.updateMany({
				where: { id: token.userId, status: "pending" },
				data: { status: "active" },
			});
			return true;
		});
	}

	async findResendCandidate(email: string): Promise<User | null> {
		return this.prisma.user.findUnique({ where: { email } });
	}

	async createResendToken(
		userId: string,
		now = new Date(),
	): Promise<string | null> {
		const rawToken = randomBytes(32).toString("base64url");
		const tokenHash = createHash("sha256").update(rawToken).digest("hex");
		return this.prisma.$transaction(async (tx) => {
			await tx.user.updateMany({
				where: { id: userId },
				data: { updatedAt: now },
			});
			const latest = await tx.emailVerificationToken.findFirst({
				where: { userId },
				orderBy: { createdAt: "desc" },
				select: { createdAt: true },
			});
			if (latest && now.getTime() - latest.createdAt.getTime() < 60_000)
				return null;
			await tx.emailVerificationToken.updateMany({
				where: { userId, consumedAt: null, invalidatedAt: null },
				data: { invalidatedAt: now },
			});
			await tx.emailVerificationToken.create({
				data: {
					userId,
					tokenHash,
					expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
				},
			});
			return rawToken;
		});
	}

	async reactivate(userId: string): Promise<void> {
		await this.prisma.user.update({
			where: { id: userId },
			data: { status: "active", isDeactivated: false, deactivatedDate: null },
		});
	}

	async deleteExpiredUser(userId: string): Promise<void> {
		await this.prisma.user.delete({ where: { id: userId } });
	}

	async touchLastLogin(userId: string): Promise<void> {
		await this.prisma.user.update({
			where: { id: userId },
			data: { lastLoginAt: new Date() },
		});
	}

	async logLoginEvent(
		userId: string | null,
		attemptedIdentifier: string,
		eventType: "login_success" | "login_failure" | "register",
		meta: { ip?: string; ua?: string } = {},
		failureReason?: string,
	): Promise<void> {
		const ua = meta.ua ?? "";
		const browser = /Edg\//.test(ua)
			? "Edge"
			: /Firefox\//.test(ua)
				? "Firefox"
				: /Chrome\//.test(ua)
					? "Chrome"
					: /Safari\//.test(ua)
						? "Safari"
						: null;
		const os = /Windows/.test(ua)
			? "Windows"
			: /Android/.test(ua)
				? "Android"
				: /iPhone|iPad|iOS/.test(ua)
					? "iOS"
					: /Mac OS/.test(ua)
						? "macOS"
						: /Linux/.test(ua)
							? "Linux"
							: null;
		const deviceType = /iPad|Tablet/.test(ua)
			? "tablet"
			: /Mobile|iPhone|Android/.test(ua)
				? "mobile"
				: ua
					? "desktop"
					: null;
		await this.prisma.loginEvent.create({
			data: {
				userId,
				attemptedIdentifier,
				eventType,
				failureReason:
					eventType === "login_failure" ? (failureReason ?? "other") : null,
				ip: meta.ip ?? null,
				userAgent: meta.ua ?? null,
				browser,
				os,
				deviceType,
			},
		});
	}
}
