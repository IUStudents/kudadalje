import { describe, expect, it, vi } from "vitest";
import { UsersRepository } from "../../src/modules/users/users.repository.js";

const ownerId = "00000000-0000-4000-8000-000000000001";

function makePrisma() {
	const prisma = {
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

describe("users dashboard repository filters", () => {
	it("scopes posts to the owner and visible/pending statuses with page boundaries", async () => {
		const prisma = makePrisma();
		prisma.question.count.mockResolvedValue(3);
		const repo = new UsersRepository(prisma as never);

		const result = await repo.findMyPosts(ownerId, { page: 2, pageSize: 2 });

		expect(result.total).toBe(3);
		expect(prisma.question.findMany).toHaveBeenCalledWith(
			expect.objectContaining({
				where: { authorId: ownerId, status: { in: ["visible", "pending"] } },
				skip: 2,
				take: 2,
			}),
		);
		expect(prisma.question.count).toHaveBeenCalledWith({
			where: { authorId: ownerId, status: { in: ["visible", "pending"] } },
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
			question: { status: { in: ["visible", "pending"] } },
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
