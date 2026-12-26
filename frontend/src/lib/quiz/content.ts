import questionsJson from "../../../content/quiz/questions.json";
import {
	type QuizQuestion,
	RIASEC_TYPES,
	type RiasecType,
	type Subject,
} from "./types.ts";

// JSON imports widen literal fields to `string`, so the content is checked
// once at load time. A typo in content/quiz/*.json fails loudly in dev and in
// the build instead of silently mis-scoring a type.

const SUBJECTS: readonly Subject[] = [
	"math",
	"physics",
	"chemistry",
	"biology",
	"informatics",
	"languages",
	"history",
	"art",
	"economics",
];

function assertType(value: string, where: string): RiasecType {
	if ((RIASEC_TYPES as readonly string[]).includes(value)) {
		return value as RiasecType;
	}
	throw new Error(`Quiz content: invalid RIASEC type "${value}" in ${where}`);
}

export const quizQuestions: readonly QuizQuestion[] =
	questionsJson.questions.map((question) => ({
		...question,
		type: assertType(question.type, `question ${question.id}`),
	}));

export const quizSubjects = SUBJECTS;
