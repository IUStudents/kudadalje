import {
	type ForumReply,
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

export function discussions(accounts: DemoAccount[]) {
	const exists = (item: { username?: string }) =>
		!item.username ||
		accounts.some((a) => a.profile.username === item.username);
	function replies(items: ForumReply[]): ForumReply[] {
		return items.filter(exists).map((reply) => ({
			...reply,
			nestedReplies: reply.nestedReplies && replies(reply.nestedReplies),
		}));
	}
	return universitiesData.flatMap((u) =>
		u.forumThreads.filter(exists).map((thread) => ({
			...thread,
			uni: u.slug,
			replies: replies(thread.replies),
		})),
	);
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
