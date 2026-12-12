import type { UpdateProfileBody } from "../../contracts/users.js";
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
			orderBy: { createdAt: "desc" },
		});
	}

	async updateProfile(userId: string, body: UpdateProfileBody): Promise<User> {
		try {
			return await this.prisma.user.update({
				where: { id: userId },
				data: {
					...(body.displayName !== undefined && {
						displayName: body.displayName,
					}),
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
