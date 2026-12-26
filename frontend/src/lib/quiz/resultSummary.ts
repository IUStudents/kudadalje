import type { PublicProfile } from "../../data/profiles";
import type { AuthUser, RecommendedOccupation } from "../api";
import type { Locale, Translations } from "../locale";
import { formatMessage, formatTuition } from "./format";
import { hollandCode, rankTypes } from "./scoring";
import type { Profile, Scores } from "./types";

export type QuizCopy = Translations<"quiz">["quiz"];

export function studentName(profile?: PublicProfile | null) {
	return profile &&
		(profile.role === "highSchool" || profile.role === "university")
		? [profile.firstName, profile.lastName].join(" ").trim()
		: undefined;
}

export function authStudentName(user?: AuthUser | null) {
	return user && (user.role === "user" || user.role === "student")
		? [user.firstName, user.lastName].join(" ").trim() || undefined
		: undefined;
}

export function buildQuizResultSummary(
	t: QuizCopy,
	scores: Scores,
	profile: Profile,
	occupations: readonly RecommendedOccupation[],
	locale: Locale,
) {
	const { results } = t;
	return {
		profile: {
			title: profile.top.map((type) => t.types[type].name).join(" + "),
			code: hollandCode(scores),
			descriptions: profile.top.map((type) => t.types[type].description),
			flatMessage: profile.flat ? results.flat : undefined,
		},
		scores: rankTypes(scores).map((type) => ({
			type,
			label: t.types[type].name,
			value: scores[type],
		})),
		occupations: occupations.map(
			({ slug, name, percent, strongestType, matchedSubjects, programs }) => {
				const reasons = [
					formatMessage(results.reasonType, {
						type: t.types[strongestType].name,
						score: scores[strongestType],
					}),
				];
				if (matchedSubjects.length)
					reasons.push(
						formatMessage(results.reasonSubjects, {
							subjects: matchedSubjects
								.map((subject) => t.preferences.subjects.options[subject])
								.join(", "),
						}),
					);
				return {
					slug,
					name,
					percent,
					matchLabel: formatMessage(results.match, { percent }),
					reason: reasons.join(" "),
					programs: programs.map((program) => ({
						uni: program.universitySlug,
						faculty: program.facultySlug,
						program: program.slug,
						name: program.name,
						shortLabel: `${program.name} (${program.universityCode})`,
						place: `${program.facultyName} · ${program.universityName}`,
						facts: [
							results.languages[program.teachingLanguage],
							formatTuition(results.tuition, program, locale) ??
								results.tuition.unknown,
						].join(" · "),
						filterWarning: program.misses.length
							? formatMessage(results.filterMiss, {
									filters: program.misses
										.map((miss) => results.filters[miss])
										.join(", "),
								})
							: undefined,
					})),
				};
			},
		),
	};
}
export type QuizResultSummary = ReturnType<typeof buildQuizResultSummary>;
export type OccupationSummary = QuizResultSummary["occupations"][number];

export function shareText(summary: QuizResultSummary) {
	return [
		summary.profile.title,
		...summary.occupations.map(({ name, matchLabel, programs }) =>
			[name, matchLabel, programs[0]?.shortLabel].filter(Boolean).join(" · "),
		),
	].join("\n");
}
