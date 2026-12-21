import { getUniversityBySlug } from "../../data/universities";
import type { DemoAccount } from "../demoAccounts";

export const questionLimits = { title: 150, content: 3000 } as const;
export type CreateQuestionInput = {
	universitySlug: string;
	title: string;
	content?: string;
};
export type DemoQuestion = CreateQuestionInput & {
	id: string;
	createdAt: string;
	updatedAt?: string;
};
export type UpdateQuestionInput = {
	id: string;
	title: string;
	content?: string;
};

export function questionErrors(title: string, content = "") {
	return {
		title: !title.trim()
			? "required"
			: title.length > questionLimits.title
				? "tooLong"
				: undefined,
		content: content.length > questionLimits.content ? "tooLong" : undefined,
	};
}

function normalizeQuestion({
	universitySlug,
	title,
	content,
}: CreateQuestionInput): CreateQuestionInput | undefined {
	if (
		typeof title !== "string" ||
		(content !== undefined && typeof content !== "string") ||
		!getUniversityBySlug(universitySlug)
	)
		return;
	const errors = questionErrors(title, content);
	if (errors.title || errors.content) return;
	const details = content?.trim();
	return {
		universitySlug,
		title: title.trim(),
		...(details && { content: details }),
	};
}

export function createQuestion(
	account: DemoAccount | undefined,
	input: CreateQuestionInput,
): DemoQuestion {
	if (!account || account.inactive) throw new Error("Sign-in required");
	const question = normalizeQuestion(input);
	if (!question) throw new Error("Invalid question");
	return {
		...question,
		id: `question-${crypto.randomUUID()}`,
		createdAt: new Date().toISOString(),
	};
}

function findQuestion(account: DemoAccount | undefined, id: string) {
	if (!account || account.inactive) return;
	return account.questions.find((q) => q.id === id);
}

// Only stored submissions belong to an author. Example threads have translated titles.
export function ownedQuestion(
	account: DemoAccount | undefined,
	thread: { id: string; username?: string; uni: string; title: unknown },
) {
	if (
		typeof thread.title !== "string" ||
		thread.username !== account?.profile.username
	)
		return;
	const question = findQuestion(account, thread.id);
	return question?.universitySlug === thread.uni ? question : undefined;
}

export function editQuestion(
	account: DemoAccount | undefined,
	input: UpdateQuestionInput,
): DemoQuestion {
	const original = findQuestion(account, input.id);
	if (!original) throw new Error("Question unavailable");
	const next = normalizeQuestion({
		universitySlug: original.universitySlug,
		title: input.title,
		content: input.content,
	});
	if (!next) throw new Error("Invalid question");
	if (next.title === original.title && next.content === original.content)
		return original;
	return {
		...next,
		id: original.id,
		createdAt: original.createdAt,
		updatedAt: new Date().toISOString(),
	};
}

export function removeQuestion(account: DemoAccount | undefined, id: string) {
	if (!account || !findQuestion(account, id))
		throw new Error("Question unavailable");
	return account.questions.filter((q) => q.id !== id);
}

function validTimestamp(value: unknown): value is string {
	return (
		typeof value === "string" &&
		Number.isFinite(Date.parse(value)) &&
		new Date(value).toISOString() === value
	);
}

// Restore only known fields. A bad question must not invalidate a whole account.
export function restoreQuestions(
	raw: unknown,
	seen: Set<string>,
): DemoQuestion[] {
	if (!Array.isArray(raw)) return [];
	const questions: DemoQuestion[] = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const { id, createdAt, updatedAt } = item;
		if (
			typeof id !== "string" ||
			!/^question-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) ||
			seen.has(id)
		)
			continue;
		if (!validTimestamp(createdAt)) continue;
		const question = normalizeQuestion(item);
		if (!question) continue;
		seen.add(id);
		questions.push({
			...question,
			id,
			createdAt,
			...(validTimestamp(updatedAt) && updatedAt >= createdAt && { updatedAt }),
		});
	}
	return questions;
}
