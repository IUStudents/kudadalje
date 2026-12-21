import { v7 as uuidv7 } from "uuid";
import type { RegisterBody } from "../../contracts/auth.js";
import type {
	PrismaClient,
	User,
	UserCredential,
} from "../../generated/prisma/client.js";
import { hashPassword } from "../../lib/password.js";
import type { Role } from "../../lib/permissions.js";
import { toAppError } from "../../lib/prisma-errors.js";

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
			where: { email: email.toLowerCase() },
		});
	}

	async findByUsername(username: string): Promise<User | null> {
		return this.prisma.user.findUnique({ where: { username } });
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

	async createRegister(body: RegisterBody): Promise<User> {
		const passwordHash = await hashPassword(body.password);
		try {
			return await this.prisma.user.create({
				data: {
					id: uuidv7(),
					username: body.username,
					email: body.email.toLowerCase(),
					firstName: body.firstName,
					lastName: body.lastName,
					displayName: `${body.firstName} ${body.lastName}`.trim(),
					role: body.role,
					locale: body.locale,
					userCredentials: { create: { passwordHash } },
				},
				include: { userCredentials: true },
			});
		} catch (err) {
			toAppError(err);
		}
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
