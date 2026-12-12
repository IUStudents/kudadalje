import type { Profile, SavedQuizState } from "../../contracts/users.js";
import type { QuizResult, User } from "../../generated/prisma/client.js";

export function toProfile(user: User): Profile {
	return {
		id: user.id,
		username: user.username,
		email: user.email,
		displayName: user.displayName,
		firstName: user.firstName,
		lastName: user.lastName,
		role: user.role as Profile["role"],
		locale: user.locale as Profile["locale"],
		avatarUrl: user.avatarUrl,
		bio: user.bio,
		universityId: user.universityId,
		facultyId: user.facultyId,
		programId: user.programId,
		graduationYear: user.graduationYear,
		emailVerified: user.emailVerified,
		createdAt: user.createdAt.toISOString(),
	};
}

export function toSavedQuizState(results: QuizResult[]): SavedQuizState {
	return {
		quizResults: results.map((r) => ({
			id: r.id,
			createdAt: r.createdAt.toISOString(),
			hollandCode: r.hollandCode,
			quizVersion: r.quizVersion,
		})),
	};
}
