import type {
	DashboardBookmarksQuery,
	DashboardQuery,
	UpdateProfileBody,
} from "../../contracts/users.js";
import type {
	PrismaClient,
	QuizResult,
	User,
} from "../../generated/prisma/client.js";
import { toAppError } from "../../lib/prisma-errors.js";

/** The only place that touches Prisma for the users module. */
export class UsersRepository {
	constructor(private prisma: PrismaClient) {}

	async findProfile(userId: string): Promise<User | null> {
		return this.prisma.user.findUnique({ where: { id: userId } });
	}

	async findSavedQuizResults(userId: string): Promise<QuizResult[]> {
		return this.prisma.quizResult.findMany({
			where: { userId },
			orderBy: [{ createdAt: "desc" }, { id: "desc" }],
		});
	}

	async findMyPosts(userId: string, query: DashboardQuery) {
		const where = { authorId: userId, status: { in: ["visible", "pending"] } };
		const [items, total] = await this.prisma.$transaction([
			this.prisma.question.findMany({
				where,
				include: {
					author: { select: { id: true, role: true } },
					university: { select: { slug: true } },
				},
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
				skip: (query.page - 1) * query.pageSize,
				take: query.pageSize,
			}),
			this.prisma.question.count({ where }),
		]);
		return { items, total };
	}

	async findMyReplies(userId: string, query: DashboardQuery) {
		const where = {
			authorId: userId,
			status: { in: ["visible", "pending"] },
			question: { status: { in: ["visible", "pending"] } },
		};
		const [items, total] = await this.prisma.$transaction([
			this.prisma.reply.findMany({
				where,
				include: {
					author: { select: { id: true, role: true } },
					question: {
						select: {
							id: true,
							title: true,
							university: { select: { slug: true } },
						},
					},
				},
				orderBy: [{ createdAt: "desc" }, { id: "desc" }],
				skip: (query.page - 1) * query.pageSize,
				take: query.pageSize,
			}),
			this.prisma.reply.count({ where }),
		]);
		return { items, total };
	}

	async findMyBookmarks(userId: string, query: DashboardBookmarksQuery) {
		const take = (query.page - 1) * query.pageSize + query.pageSize;
		const [
			universities,
			faculties,
			programs,
			universityTotal,
			facultyTotal,
			programTotal,
		] = await this.prisma.$transaction([
			this.prisma.universityBookmark.findMany({
				where: { userId, university: { deleted: false } },
				include: { university: { include: { universityTranslations: true } } },
				orderBy: [{ createdAt: "desc" }, { universityId: "desc" }],
				take,
			}),
			this.prisma.facultyBookmark.findMany({
				where: {
					userId,
					faculty: { deleted: false, university: { deleted: false } },
				},
				include: {
					faculty: {
						include: {
							facultyTranslations: true,
							university: { select: { slug: true } },
						},
					},
				},
				orderBy: [{ createdAt: "desc" }, { facultyId: "desc" }],
				take,
			}),
			this.prisma.programBookmark.findMany({
				where: {
					userId,
					program: {
						deleted: false,
						faculty: { deleted: false, university: { deleted: false } },
					},
				},
				include: {
					program: {
						include: {
							programTranslations: true,
							faculty: {
								include: {
									facultyTranslations: true,
									university: { include: { universityTranslations: true } },
								},
							},
						},
					},
				},
				orderBy: [{ createdAt: "desc" }, { programId: "desc" }],
				take,
			}),
			this.prisma.universityBookmark.count({
				where: { userId, university: { deleted: false } },
			}),
			this.prisma.facultyBookmark.count({
				where: {
					userId,
					faculty: { deleted: false, university: { deleted: false } },
				},
			}),
			this.prisma.programBookmark.count({
				where: {
					userId,
					program: {
						deleted: false,
						faculty: { deleted: false, university: { deleted: false } },
					},
				},
			}),
		]);
		return {
			universities,
			faculties,
			programs,
			total: universityTotal + facultyTotal + programTotal,
		};
	}

	async updateProfile(userId: string, body: UpdateProfileBody): Promise<User> {
		try {
			return await this.prisma.user.update({
				where: { id: userId },
				data: {
					...(body.avatarUrl !== undefined && { avatarUrl: body.avatarUrl }),
					...(body.bio !== undefined && { bio: body.bio }),
					...(body.locale !== undefined && { locale: body.locale }),
					...(body.universityId !== undefined && {
						universityId: body.universityId,
					}),
					...(body.facultyId !== undefined && { facultyId: body.facultyId }),
					...(body.programId !== undefined && { programId: body.programId }),
					...(body.graduationYear !== undefined && {
						graduationYear: body.graduationYear,
					}),
				},
			});
		} catch (err) {
			toAppError(err);
			throw err;
		}
	}
}
