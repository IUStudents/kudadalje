import type {
	Profile,
	UpdateProfileBody,
	UserMeResponse,
} from "../../contracts/users.js";
import { UnauthorizedError } from "../../lib/errors.js";
import { toProfile, toSavedQuizState } from "./users.mapper.js";
import type { UsersRepository } from "./users.repository.js";

/** Business rules for users. Private dashboard data is owner-only. */
export class UsersService {
	constructor(private repo: UsersRepository) {}

	async getMe(userId: string): Promise<UserMeResponse> {
		const user = await this.repo.findProfile(userId);
		if (!user) throw new UnauthorizedError();
		const saved = await this.repo.findSavedQuizResults(userId);
		return { profile: toProfile(user), savedQuiz: toSavedQuizState(saved) };
	}

	async updateMe(userId: string, body: UpdateProfileBody): Promise<Profile> {
		const user = await this.repo.updateProfile(userId, body);
		return toProfile(user);
	}
}
