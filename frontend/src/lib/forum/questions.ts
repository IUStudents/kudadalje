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

// Restore only known fields. A bad question must not invalidate a whole account.
export function restoreQuestions(
	raw: unknown,
	seen: Set<string>,
): DemoQuestion[] {
	if (!Array.isArray(raw)) return [];
	const questions: DemoQuestion[] = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const { id, createdAt } = item;
		if (
			typeof id !== "string" ||
			!/^question-[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) ||
			seen.has(id)
		)
			continue;
		if (
			typeof createdAt !== "string" ||
			!Number.isFinite(Date.parse(createdAt)) ||
			new Date(createdAt).toISOString() !== createdAt
		)
			continue;
		const question = normalizeQuestion(item);
		if (!question) continue;
		seen.add(id);
		questions.push({ ...question, id, createdAt });
	}
	return questions;
}
