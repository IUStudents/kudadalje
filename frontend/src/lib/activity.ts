import { profiles } from "../data/profiles";
import {
	type ForumReply,
	type ForumThread,
	getUniversityBySlug,
	universitiesData,
} from "../data/universities";
import type { DemoAccount } from "./demoAccounts";
import { defaultLocale, type Locale } from "./locale.ts";

export function resolveBookmark(key: string, locale: Locale = defaultLocale) {
	const parts = key.split("/");
	if (parts.length > 3 || parts.some((part) => !part)) return;
	const [uni, facultyId, programId] = parts;
	if (!uni) return;
	const university = getUniversityBySlug(uni);
	const faculty = university?.faculties.find((f) => f.id === facultyId);
	const program = faculty?.programs.find((p) => p.id === programId);
	if (!university || (facultyId && !faculty) || (programId && !program)) return;
	const kind = program ? "program" : faculty ? "faculty" : "university";
	return {
		key,
		kind,
		uni,
		faculty: facultyId,
		program: programId,
		programSlug: program?.slug,
		name: (program?.name ?? faculty?.name ?? university.fullName)[locale],
		university: university.name[locale],
		location: university.location[locale],
		type: university.type,
	} as const;
}

export type Discussion = Omit<ForumThread, "title"> & {
	uni: string;
	title: ForumThread["title"] | string;
	content?: string;
	updatedAt?: string;
};

// Some browsers fall back to English month names for Bosnian.
export function discussionDate(value: string, locale: Locale) {
	const date = new Date(value);
	return locale === "bs"
		? `${date.getUTCDate()}. ${date.getUTCMonth() + 1}. ${date.getUTCFullYear()}.`
		: date.toLocaleDateString("en", { dateStyle: "medium", timeZone: "UTC" });
}

export function questionText(
	thread: Pick<Discussion, "title" | "content">,
	locale: Locale,
) {
	return {
		title:
			typeof thread.title === "string" ? thread.title : thread.title[locale],
		content: thread.content,
	};
}

export function discussions(accounts: DemoAccount[]): Discussion[] {
	const submitted = accounts.flatMap(({ profile, questions }) => {
		// Only the original sample identity can be shown when profile edits are private.
		const original = profiles.find((p) => p.username === profile.username);
		const author = original
			? `${original.firstName} ${original.lastName.charAt(0)}.`
			: profile.username;
		return questions.map(
			({
				id,
				universitySlug,
				createdAt,
				updatedAt,
				title,
				content,
			}): Discussion => ({
				id,
				uni: universitySlug,
				date: createdAt,
				updatedAt,
				title,
				content,
				username: profile.username,
				role: profile.role,
				author,
				replies: [],
			}),
		);
	});
	submitted.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
	const exists = (item: { username?: string }) =>
		!item.username ||
		accounts.some((a) => a.profile.username === item.username);
	function replies(items: ForumReply[]): ForumReply[] {
		return items.filter(exists).map((reply) => ({
			...reply,
			nestedReplies: reply.nestedReplies && replies(reply.nestedReplies),
		}));
	}
	const examples = universitiesData.flatMap((u) =>
		u.forumThreads.filter(exists).map((thread) => ({
			...thread,
			uni: u.slug,
			replies: replies(thread.replies),
		})),
	);
	return [...submitted, ...examples];
}
function flatten(items: ForumReply[]): ForumReply[] {
	return items.flatMap((r) => [r, ...flatten(r.nestedReplies ?? [])]);
}
export function getActivity(username: string, accounts: DemoAccount[]) {
	const threads = discussions(accounts);
	const posts = threads
		.filter((thread) => thread.username === username)
		.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
	const replies = threads
		.filter((thread) => thread.username !== username)
		.flatMap(({ replies, ...thread }) =>
			flatten(replies)
				.filter((r) => r.username === username)
				.map((reply) => ({ thread, reply })),
		)
		.sort((a, b) => (b.reply.date ?? "").localeCompare(a.reply.date ?? ""));
	return { posts, replies };
}
