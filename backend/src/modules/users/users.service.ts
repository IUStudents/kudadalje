import type { Profile, UpdateProfileBody } from "../../contracts/users.js";
import { NotFoundError } from "../../lib/errors.js";
import { toProfile, toSavedQuizState } from "./users.mapper.js";
import type { UsersRepository } from "./users.repository.js";

/** Business rules for users. Private dashboard data is owner-only. */
export class UsersService {
	constructor(private repo: UsersRepository) {}

	async getMe(userId: string): Promise<{
		profile: Profile;
		savedQuiz: ReturnType<typeof toSavedQuizState>;
	}> {
		const user = await this.repo.findProfile(userId);
		if (!user) throw new NotFoundError("User not found");
		const saved = await this.repo.findSavedQuizResults(userId);
		return { profile: toProfile(user), savedQuiz: toSavedQuizState(saved) };
	}

	async updateMe(userId: string, body: UpdateProfileBody): Promise<Profile> {
		const user = await this.repo.updateProfile(userId, body);
		return toProfile(user);
	}
}
