import type { PublicProfile } from "../../data/profiles";
import type { Translations } from "../locale";
import { formatMessage } from "./format";
import { rankTypes } from "./scoring";
import type { Profile, ProgramMatch, Scores } from "./types";

export type QuizCopy = Translations<"quiz">["quiz"];

export function studentName(profile?: PublicProfile | null) {
	return profile &&
		(profile.role === "highSchool" || profile.role === "university")
		? [profile.firstName, profile.lastName].join(" ").trim()
		: undefined;
}

export function buildQuizResultSummary(
	t: QuizCopy,
	scores: Scores,
	profile: Profile,
	matches: readonly ProgramMatch[],
) {
	const { results } = t;
	return {
		profile: {
			title: profile.top.map((type) => t.types[type].name).join(" + "),
			descriptions: profile.top.map((type) => t.types[type].description),
			flatMessage: profile.flat ? results.flat : undefined,
		},
		scores: rankTypes(scores).map((type) => ({
			type,
			label: t.types[type].name,
			value: scores[type],
		})),
		programs: matches.map(
			({
				program: { slug },
				percent,
				strongestType,
				matchedSubjects,
				misses,
			}) => {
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
					name: t.programs[slug as keyof typeof t.programs] ?? slug,
					percent,
					matchLabel: formatMessage(results.match, { percent }),
					reason: reasons.join(" "),
					filterWarning: misses.length
						? formatMessage(results.filterMiss, {
								filters: misses.map((miss) => results.filters[miss]).join(", "),
							})
						: undefined,
				};
			},
		),
	};
}
export type QuizResultSummary = ReturnType<typeof buildQuizResultSummary>;

export function shareText(summary: QuizResultSummary) {
	return [
		summary.profile.title,
		...summary.programs.map(
			({ name, matchLabel }) => `${name} · ${matchLabel}`,
		),
	].join("\n");
}
