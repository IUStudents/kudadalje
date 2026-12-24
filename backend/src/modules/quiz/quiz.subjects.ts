import type { QuizSubject } from "../../contracts/quiz.js";

/**
 * School subjects behind each occupation, keyed by O*NET-SOC code prefix.
 * The longest matching prefix wins. The catalog has no subjects of its own, so
 * this only adds a small bonus on top of the interest match.
 */
const SUBJECTS_BY_PREFIX: Readonly<Record<string, readonly QuizSubject[]>> = {
	"11-": ["economics"],
	"11-9013": ["biology", "economics"],
	"11-9021": ["math", "physics"],
	"13-": ["economics", "math"],
	"13-1041": ["economics", "history"],
	"13-1071": ["economics", "languages"],
	"13-1199": ["informatics", "history"],
	"15-": ["informatics", "math"],
	"15-1255": ["informatics", "art"],
	"15-2011": ["math", "economics"],
	"17-": ["math", "physics"],
	"17-1011": ["art", "math"],
	"17-1012": ["art", "biology"],
	"17-2031": ["biology", "physics"],
	"17-2041": ["chemistry", "math"],
	"17-2061": ["informatics", "physics"],
	"17-2081": ["chemistry", "biology"],
	"17-2112": ["math", "economics"],
	"17-2199.05": ["physics", "informatics"],
	"19-1": ["biology", "chemistry"],
	"19-2012": ["physics", "math"],
	"19-2031": ["chemistry", "physics"],
	"19-2041": ["biology", "chemistry"],
	"19-3": ["history", "languages"],
	"19-3011": ["economics", "math"],
	"19-303": ["biology", "languages"],
	"19-3051": ["math", "art"],
	"19-3092": ["history", "biology"],
	"19-5": ["chemistry", "biology"],
	"21-": ["languages", "history"],
	"23-": ["history", "languages"],
	"25-2": ["languages", "history"],
	"25-2011": ["art", "languages"],
	"25-4": ["history", "languages"],
	"25-4012": ["history", "art"],
	"25-4013": ["history", "art"],
	"27-1": ["art", "informatics"],
	"27-1013": ["art", "history"],
	"27-2": ["art", "languages"],
	"27-2022": ["biology"],
	"27-3": ["languages", "history"],
	"27-4": ["art", "informatics"],
	"29-": ["biology", "chemistry"],
	"29-1123": ["biology", "physics"],
	"29-2034": ["biology", "physics"],
	"33-": ["history", "languages"],
	"39-7": ["languages", "history"],
	"39-9": ["biology"],
	"41-3041": ["languages", "history"],
	"53-2": ["math", "physics"],
};

export function subjectsForOccupation(
	onetCode: string | null,
): readonly QuizSubject[] {
	for (let length = onetCode?.length ?? 0; length > 0; length--) {
		const subjects = SUBJECTS_BY_PREFIX[onetCode?.slice(0, length) ?? ""];
		if (subjects) return subjects;
	}
	return [];
}
