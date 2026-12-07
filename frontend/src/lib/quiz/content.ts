import programsJson from "../../../content/quiz/programs.sample.json";
import questionsJson from "../../../content/quiz/questions.json";
import {
	type QuizProgram,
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

function assertSubject(value: string, where: string): Subject {
	if ((SUBJECTS as readonly string[]).includes(value)) return value as Subject;
	throw new Error(`Quiz content: invalid subject "${value}" in ${where}`);
}

export const quizQuestions: readonly QuizQuestion[] =
	questionsJson.questions.map((question) => ({
		...question,
		type: assertType(question.type, `question ${question.id}`),
	}));

export const quizPrograms: readonly QuizProgram[] = programsJson.programs.map(
	(program) => {
		const where = `program ${program.slug}`;
		for (const letter of program.riasec) assertType(letter, where);
		if (program.type !== "public" && program.type !== "private") {
			throw new Error(`Quiz content: invalid type in ${where}`);
		}
		if (program.language !== "bs" && program.language !== "en") {
			throw new Error(`Quiz content: invalid language in ${where}`);
		}
		return {
			...program,
			type: program.type,
			language: program.language,
			subjects: program.subjects.map((subject) =>
				assertSubject(subject, where),
			),
		};
	},
);

export const quizSubjects = SUBJECTS;
