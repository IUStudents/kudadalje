import { describe, expect, it, vi } from "vitest";
import { UsersRepository } from "../../src/modules/users/users.repository.js";

const passwordDeps = vi.hoisted(() => ({
	hashPassword: vi.fn(),
	verifyPassword: vi.fn(),
}));

vi.mock("../../src/lib/password.js", () => passwordDeps);

const ownerId = "00000000-0000-4000-8000-000000000001";
const otherId = "00000000-0000-4000-8000-000000000002";

function makePrisma() {
	const prisma = {
		user: { findUnique: vi.fn() },
		userProfileLinkService: { findMany: vi.fn().mockResolvedValue([]) },
		userCredential: { findUnique: vi.fn() },
		userNotificationSettings: { findUnique: vi.fn() },
		loginEvent: { findMany: vi.fn().mockResolvedValue([]) },
		question: { findMany: vi.fn().mockResolvedValue([]), count: vi.fn() },
		reply: { findMany: vi.fn().mockResolvedValue([]), count: vi.fn() },
		universityBookmark: {
			findMany: vi.fn().mockResolvedValue([]),
			count: vi.fn(),
		},
		facultyBookmark: {
			findMany: vi.fn().mockResolvedValue([]),
			count: vi.fn(),
		},
		programBookmark: {
			findMany: vi.fn().mockResolvedValue([]),
			count: vi.fn(),
		},
		$transaction: vi.fn(async (operations: Promise<unknown>[]) =>
			Promise.all(operations),
		),
	};
	return prisma;
}

function makeWritePrisma() {
	const prisma = {
		user: {
			findUnique: vi.fn(),
			update: vi.fn(),
			updateMany: vi.fn(),
			delete: vi.fn(),
		},
		userCredential: { findUnique: vi.fn(), updateMany: vi.fn() },
		userProfileLinkService: { findMany: vi.fn() },
		userProfileLink: {
			findMany: vi.fn().mockResolvedValue([]),
			deleteMany: vi.fn(),
			createMany: vi.fn(),
		},
		quizResult: { findMany: vi.fn().mockResolvedValue([]) },
		question: { findMany: vi.fn().mockResolvedValue([]) },
		reply: { findMany: vi.fn().mockResolvedValue([]) },
		universityBookmark: { findMany: vi.fn().mockResolvedValue([]) },
		facultyBookmark: { findMany: vi.fn().mockResolvedValue([]) },
		programBookmark: { findMany: vi.fn().mockResolvedValue([]) },
		userNotificationSettings: {
			findUnique: vi.fn(),
			upsert: vi.fn(),
		},
		emailChangeToken: {
			updateMany: vi.fn(),
			create: vi.fn(),
			findUnique: vi.fn(),
		},
		loginEvent: { findMany: vi.fn() },
		auditLog: { create: vi.fn() },
		$transaction: vi.fn(),
	};
	prisma.$transaction.mockImplementation(
		(callback: (tx: typeof prisma) => Promise<unknown>) => callback(prisma),
	);
	return prisma;
}

describe("users dashboard repository filters", () => {
	it("scopes posts to the owner and visible/pending statuses with page boundaries", async () => {
		const prisma = makePrisma();
		prisma.question.count.mockResolvedValue(3);
		const repo = new UsersRepository(prisma as never);

		const result = await repo.findMyPosts(ownerId, { page: 2, pageSize: 2 });

		expect(result.total).toBe(3);
		expect(prisma.question.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: {
					authorId: ownerId,
					deletedAt: null,
					university: { status: "published", deleted: false },
					status: { in: ["visible", "pending"] },
				},
				skip: 2,
				take: 2,
			}),
		);
		expect(prisma.question.count).toHaveBeenCalledWith({
			where: {
				authorId: ownerId,
				deletedAt: null,
				university: { status: "published", deleted: false },
				status: { in: ["visible", "pending"] },
			},
		});
	});

	it("scopes replies to the owner and visible/pending parent questions", async () => {
		const prisma = makePrisma();
		prisma.reply.count.mockResolvedValue(2);
		const repo = new UsersRepository(prisma as never);

		await repo.findMyReplies(ownerId, { page: 1, pageSize: 20 });

		const expectedWhere = {
			authorId: ownerId,
			status: { in: ["visible", "pending"] },
			question: {
				university: { status: "published", deleted: false },
				status: { in: ["visible", "pending"] },
			},
		};
		expect(prisma.reply.findMany).toHaveBeenCalledWith(
			expect.objectContaining({ where: expectedWhere, skip: 0, take: 20 }),
		);
		expect(prisma.reply.count).toHaveBeenCalledWith({ where: expectedWhere });
	});

	it("filters deleted bookmark entities and fetches enough candidates for merged paging", async () => {
		const prisma = makePrisma();
		prisma.universityBookmark.count.mockResolvedValue(1);
		prisma.facultyBookmark.count.mockResolvedValue(2);
		prisma.programBookmark.count.mockResolvedValue(3);
		const repo = new UsersRepository(prisma as never);

		const result = await repo.findMyBookmarks(ownerId, {
			page: 3,
			pageSize: 4,
			locale: "en",
		});

		expect(result.total).toBe(6);
		expect(prisma.universityBookmark.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { userId: ownerId, university: { deleted: false } },
				take: 12,
			}),
		);
		expect(prisma.facultyBookmark.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: {
					userId: ownerId,
					faculty: { deleted: false, university: { deleted: false } },
				},
				take: 12,
			}),
		);
		expect(prisma.programBookmark.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: {
					userId: ownerId,
					program: {
						deleted: false,
						faculty: { deleted: false, university: { deleted: false } },
					},
				},
				take: 12,
			}),
		);
	});
});

describe("users settings repository reads", () => {
	it("keeps profile reads owner-scoped and filters inactive profile services", async () => {
		const prisma = makePrisma();
		prisma.user.findUnique.mockImplementation(
			async ({ where }: { where: { id: string } }) =>
				where.id === ownerId
					? {
							username: "owner",
							role: "student",
							firstName: "Owner",
							lastName: "User",
							avatarUrl: null,
							bio: "Submitted text",
							job: "Engineer",
							employer: "IUS",
							namePrefix: null,
							professionalTitle: null,
							locale: "bs",
							timeZone: "Europe/Sarajevo",
							profileLinks: [
								{
									position: 0,
									serviceKey: "linkedin",
									href: "https://linkedin.com/in/owner",
								},
							],
						}
					: null,
		);
		const repo = new UsersRepository(prisma as never);

		const result = await repo.findProfileSettings(ownerId);

		expect(result?.username).toBe("owner");
		expect(await repo.findProfileSettings(otherId)).toBeNull();
		expect(prisma.user.findUnique).toHaveBeenNthCalledWith(1, {
			where: { id: ownerId },
			select: expect.objectContaining({
				profileLinks: {
					where: { service: { isActive: true } },
					orderBy: [{ position: "asc" }, { serviceKey: "asc" }],
					select: { position: true, serviceKey: true, href: true },
				},
			}),
		});
	});

	it("does not select credentials while exposing account password presence", async () => {
		const prisma = makePrisma();
		prisma.user.findUnique.mockResolvedValue({
			email: "owner@example.com",
			emailVerified: true,
			pendingEmail: "new@example.com",
			profileVisibility: "members",
			status: "active",
			isDeactivated: false,
			deactivatedDate: null,
			createdAt: new Date("2026-01-01T00:00:00.000Z"),
		});
		prisma.userCredential.findUnique.mockResolvedValue({ userId: ownerId });
		const repo = new UsersRepository(prisma as never);

		const result = await repo.findAccountSettings(ownerId);

		expect(result?.hasPassword).toBe(true);
		expect(result?.pendingEmail).toBe("new@example.com");
		expect(JSON.stringify(result)).not.toContain("passwordHash");
		expect(prisma.userCredential.findUnique).toHaveBeenCalledWith({
			where: { userId: ownerId },
			select: { userId: true },
		});
	});

	it("returns explicit notification defaults and owner timezone when the row is missing", async () => {
		const prisma = makePrisma();
		prisma.user.findUnique.mockResolvedValue({ timeZone: null });
		prisma.userNotificationSettings.findUnique.mockResolvedValue(null);
		const repo = new UsersRepository(prisma as never);

		await expect(repo.findNotificationSettings(ownerId)).resolves.toEqual({
			enabled: true,
			logins: true,
			updates: true,
			marketing: false,
			mentions: true,
			universities: true,
			quiet: false,
			from: "22:00",
			until: "08:00",
			effectiveTimeZone: "UTC",
		});
		expect(prisma.userNotificationSettings.findUnique).toHaveBeenCalledWith({
			where: { userId: ownerId },
			select: expect.any(Object),
		});
	});

	it("bounds security reads, marks the current session, and excludes failed events and secrets", async () => {
		const prisma = makePrisma();
		prisma.user.findUnique.mockResolvedValue({ id: ownerId });
		prisma.loginEvent.findMany.mockResolvedValue([
			{
				createdAt: new Date("2026-12-23T15:00:00.000Z"),
				browser: "Firefox",
				os: "Linux",
				deviceType: "desktop",
				countryCode: "BA",
				city: "Sarajevo",
				eventType: "login_success",
				attemptedIdentifier: "secret@example.com",
				tokenHash: "must-not-be-returned",
			},
		]);
		const sessions = {
			list: vi.fn().mockResolvedValue([
				{
					id: "current-session-hash-123456",
					userId: ownerId,
					createdAt: 1_700_000_000,
					lastActivityAt: 1_700_000_100,
					absExp: 1_800_000_000,
					ttlS: 3600,
					ip: "127.0.0.1",
					ua: "Firefox on Linux",
				},
			]),
		};
		const repo = new UsersRepository(prisma as never, sessions);

		const result = await repo.findSecuritySettings(
			ownerId,
			"current-session-hash-123456",
		);

		expect(result?.sessions[0]).toMatchObject({
			id: "current-session-hash-123456",
			current: true,
			device: "Firefox on Linux",
		});
		expect(result?.recentLoginEvents[0]).toMatchObject({
			eventType: "login_success",
			success: true,
			location: "Sarajevo, BA",
		});
		expect(JSON.stringify(result)).not.toContain("secret@example.com");
		expect(JSON.stringify(result)).not.toContain("tokenHash");
		expect(sessions.list).toHaveBeenCalledWith(ownerId, 50);
		expect(prisma.loginEvent.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: {
					userId: ownerId,
					eventType: { in: ["login_success", "register"] },
				},
				take: 30,
			}),
		);
	});

	it("returns null for a deleted owner and empty settings collections", async () => {
		const prisma = makePrisma();
		prisma.user.findUnique.mockResolvedValue(null);
		const repo = new UsersRepository(prisma as never);

		expect(await repo.findProfileSettings(ownerId)).toBeNull();
		expect(await repo.findAccountSettings(ownerId)).toBeNull();
		expect(await repo.findNotificationSettings(ownerId)).toBeNull();
		expect(await repo.findSecuritySettings(ownerId)).toBeNull();
	});
});

describe("users settings repository writes", () => {
	it("replaces profile links atomically and normalizes positions", async () => {
		const prisma = makeWritePrisma();
		prisma.user.findUnique.mockResolvedValue({
			firstName: "Old",
			lastName: "Name",
		});
		prisma.userProfileLinkService.findMany.mockResolvedValue([
			{ key: "github" },
		]);
		const repo = new UsersRepository(prisma as never);
		vi.spyOn(repo, "findProfileSettings").mockResolvedValue({
			username: "owner",
			role: "student",
			firstName: "New",
			lastName: "Name",
			avatarUrl: null,
			bio: "bio",
			job: null,
			workplace: null,
			prefix: null,
			title: null,
			locale: "bs",
			timeZone: null,
			links: [
				{ position: 0, serviceKey: "github", href: "https://github.com/owner" },
			],
			linkServices: [{ key: "github", name: "GitHub" }],
		});

		const result = await repo.updateProfileSettings(ownerId, {
			firstName: " New ",
			bio: " bio ",
			links: [
				{
					position: 9,
					serviceKey: "github",
					href: " https://github.com/owner ",
				},
			],
		});

		expect(result?.links[0]?.position).toBe(0);
		expect(prisma.user.update).toHaveBeenCalledWith({
			where: { id: ownerId },
			data: { firstName: "New", displayName: "New Name", bio: "bio" },
		});
		expect(prisma.userProfileLink.deleteMany).toHaveBeenCalledWith({
			where: { userId: ownerId },
		});
		expect(prisma.userProfileLink.createMany).toHaveBeenCalledWith({
			data: [
				{
					userId: ownerId,
					position: 0,
					serviceKey: "github",
					href: "https://github.com/owner",
				},
			],
		});
		expect(prisma.auditLog.create).toHaveBeenCalledWith(
			expect.objectContaining({
				data: expect.objectContaining({ action: "settings.profile_updated" }),
			}),
		);
	});

	it("rejects inactive profile services before deleting existing links", async () => {
		const prisma = makeWritePrisma();
		prisma.user.findUnique.mockResolvedValue({
			firstName: "Old",
			lastName: "Name",
		});
		prisma.userProfileLinkService.findMany.mockResolvedValue([]);
		const repo = new UsersRepository(prisma as never);

		await expect(
			repo.updateProfileSettings(ownerId, {
				links: [
					{ position: 0, serviceKey: "inactive", href: "https://example.com" },
				],
			}),
		).rejects.toMatchObject({ code: "invalid_profile_link_service" });
		expect(prisma.userProfileLink.deleteMany).not.toHaveBeenCalled();
		expect(prisma.userProfileLink.createMany).not.toHaveBeenCalled();
	});

	it("creates one pending email token and preserves the current email", async () => {
		const prisma = makeWritePrisma();
		prisma.user.findUnique
			.mockResolvedValueOnce({ email: "old@example.com", pendingEmail: null })
			.mockResolvedValueOnce(null);
		prisma.emailChangeToken.updateMany.mockResolvedValue({ count: 0 });
		const repo = new UsersRepository(prisma as never);
		vi.spyOn(repo, "findAccountSettings").mockResolvedValue({
			email: "old@example.com",
			emailVerified: true,
			pendingEmail: "new@example.com",
			visibility: "public",
			status: "active",
			isDeactivated: false,
			deactivatedAt: null,
			hasPassword: true,
			createdAt: new Date("2026-01-01T00:00:00.000Z"),
		});

		const result = await repo.updateAccountSettings(ownerId, {
			requestedEmail: "new@example.com",
		});

		expect(result?.settings.email).toBe("old@example.com");
		expect(result?.emailChangeToken).toMatch(/^[A-Za-z0-9_-]{43}$/);
		expect(prisma.user.update).toHaveBeenCalledWith({
			where: { id: ownerId },
			data: { pendingEmail: "new@example.com" },
		});
		expect(prisma.emailChangeToken.create).toHaveBeenCalledWith({
			data: expect.objectContaining({
				userId: ownerId,
				email: "new@example.com",
				tokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
			}),
		});
	});

	it("claims email-change tokens transactionally and invalidates remaining tokens", async () => {
		const prisma = makeWritePrisma();
		prisma.emailChangeToken.updateMany
			.mockResolvedValueOnce({ count: 1 })
			.mockResolvedValueOnce({ count: 2 });
		prisma.emailChangeToken.findUnique.mockResolvedValue({
			userId: ownerId,
			email: "verified@example.com",
		});
		prisma.user.updateMany.mockResolvedValue({ count: 1 });
		const repo = new UsersRepository(prisma as never);

		await expect(
			repo.verifyEmailChange(
				"a".repeat(43),
				new Date("2026-12-23T00:00:00.000Z"),
			),
		).resolves.toEqual({ verified: true, email: "verified@example.com" });
		expect(prisma.user.updateMany).toHaveBeenCalledWith({
			where: { id: ownerId },
			data: {
				email: "verified@example.com",
				pendingEmail: null,
				emailVerified: true,
			},
		});
		expect(prisma.emailChangeToken.updateMany).toHaveBeenNthCalledWith(
			2,
			expect.objectContaining({
				where: { userId: ownerId, consumedAt: null, invalidatedAt: null },
			}),
		);
	});

	it("upserts notifications while preserving omitted values and validating quiet hours", async () => {
		const prisma = makeWritePrisma();
		prisma.user.findUnique.mockResolvedValue({ id: ownerId });
		prisma.userNotificationSettings.findUnique.mockResolvedValue({
			enabled: false,
			logins: false,
			updates: true,
			marketing: false,
			mentions: true,
			universities: true,
			quiet: false,
			from: "22:00",
			until: "08:00",
		});
		const repo = new UsersRepository(prisma as never);
		vi.spyOn(repo, "findNotificationSettings").mockResolvedValue({
			enabled: false,
			logins: false,
			updates: true,
			marketing: true,
			mentions: true,
			universities: true,
			quiet: false,
			from: "22:00",
			until: "08:00",
			effectiveTimeZone: "UTC",
		});

		await repo.updateNotificationSettings(ownerId, { marketing: true });

		expect(prisma.userNotificationSettings.upsert).toHaveBeenCalledWith({
			where: { userId: ownerId },
			update: { marketing: true },
			create: {
				userId: ownerId,
				enabled: false,
				logins: false,
				updates: true,
				marketing: true,
				mentions: true,
				universities: true,
				quiet: false,
				from: "22:00",
				until: "08:00",
			},
		});

		await expect(
			repo.updateNotificationSettings(ownerId, {
				quiet: true,
				from: "10:00",
				until: "10:00",
			}),
		).rejects.toMatchObject({ code: "invalid_quiet_hours" });
	});

	it("changes passwords and revokes only other sessions by default", async () => {
		const prisma = makeWritePrisma();
		prisma.userCredential.findUnique.mockResolvedValue({
			passwordHash: "old-hash",
		});
		prisma.userCredential.updateMany.mockResolvedValue({ count: 1 });
		passwordDeps.verifyPassword.mockResolvedValue(true);
		passwordDeps.hashPassword.mockResolvedValue("new-hash");
		const sessions = {
			list: vi.fn(),
			revokeAllExcept: vi.fn().mockResolvedValue(2),
		};
		const repo = new UsersRepository(prisma as never, sessions);

		await expect(
			repo.changePassword(
				ownerId,
				{
					currentPassword: "OldPassword1!",
					newPassword: "NewPassword1!",
					revokeOtherSessions: true,
				},
				"current-session-hash-123456",
			),
		).resolves.toEqual({ changed: true, otherSessionsRevoked: true });
		expect(prisma.userCredential.updateMany).toHaveBeenCalledWith({
			where: { userId: ownerId },
			data: { passwordHash: "new-hash" },
		});
		expect(sessions.revokeAllExcept).toHaveBeenCalledWith(
			ownerId,
			"current-session-hash-123456",
		);
	});

	it("keeps lifecycle writes owner-scoped and revokes sessions after deactivation", async () => {
		const prisma = makeWritePrisma();
		prisma.user.updateMany.mockResolvedValue({ count: 1 });
		prisma.user.findUnique.mockResolvedValue({ id: ownerId });
		prisma.user.delete.mockResolvedValue({});
		const sessions = {
			list: vi.fn(),
			revokeAllForUser: vi.fn().mockResolvedValue(3),
		};
		const repo = new UsersRepository(prisma as never, sessions);

		await expect(repo.deactivateAccount(ownerId)).resolves.toEqual({
			deactivated: true,
		});
		expect(sessions.revokeAllForUser).toHaveBeenCalledWith(ownerId);
		await expect(repo.deleteAccount(ownerId)).resolves.toEqual({
			deleted: true,
		});
		expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: ownerId } });
		expect(prisma.auditLog.create).toHaveBeenCalledWith(
			expect.objectContaining({
				data: expect.objectContaining({ action: "settings.account_deleted" }),
			}),
		);
	});

	it("exports only bounded owner data and never credential or token fields", async () => {
		const prisma = makeWritePrisma();
		prisma.user.findUnique.mockResolvedValue({
			username: "owner",
			email: "owner@example.com",
			firstName: "Owner",
			lastName: "User",
			displayName: "Owner User",
			bio: null,
			job: null,
			employer: null,
			locale: "bs",
			timeZone: "UTC",
			createdAt: new Date("2026-01-01T00:00:00.000Z"),
		});
		prisma.userProfileLink.findMany = vi.fn().mockResolvedValue([]);
		prisma.userNotificationSettings.findUnique.mockResolvedValue(null);
		prisma.loginEvent.findMany = vi.fn().mockResolvedValue([]);
		const repo = new UsersRepository(prisma as never);

		const result = await repo.findSettingsExportData(ownerId);

		expect(result?.profile.email).toBe("owner@example.com");
		expect(JSON.stringify(result)).not.toContain("passwordHash");
		expect(JSON.stringify(result)).not.toContain("tokenHash");
		expect(prisma.question.findMany).toHaveBeenCalledWith(
			expect.objectContaining({ where: { authorId: ownerId }, take: 100 }),
		);
		expect(prisma.quizResult.findMany).toHaveBeenCalledWith(
			expect.objectContaining({ where: { userId: ownerId }, take: 100 }),
		);
	});
});
