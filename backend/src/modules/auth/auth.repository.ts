import type { RegisterBody } from "../../contracts/auth.js";
import type {
	PrismaClient,
	User,
	UserCredential,
} from "../../generated/prisma/client.js";
import { hashPassword } from "../../lib/password.js";
import { toAppError } from "../../lib/prisma-errors.js";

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
				status: { not: "deactivated" },
			},
			include: { userCredentials: true },
		});
	}

	async findByEmail(email: string): Promise<User | null> {
		return this.prisma.user.findUnique({
			where: { email: email.toLowerCase() },
		});
	}

	async createRegister(body: RegisterBody): Promise<User> {
		const passwordHash = await hashPassword(body.password);
		try {
			return await this.prisma.user.create({
				data: {
					username: body.username,
					email: body.email.toLowerCase(),
					firstName: body.firstName,
					lastName: body.lastName,
					displayName: body.displayName,
					role: body.role,
					locale: body.locale,
					status: "active",
					userCredentials: { create: { passwordHash } },
				},
				include: { userCredentials: true },
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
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
		eventType: "login_success" | "login_failure",
		failureReason?: "unknown_user" | "bad_password" | "account_disabled",
	): Promise<void> {
		await this.prisma.loginEvent.create({
			data: {
				userId,
				attemptedIdentifier,
				eventType,
				failureReason:
					eventType === "login_failure" ? (failureReason ?? "other") : null,
			},
		});
	}
}
