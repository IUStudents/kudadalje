import { programLink } from "../data/navigation";
import { getUniversityBySlug } from "../data/universities";
import {
	assertBookmarkLocator,
	type BookmarkLocator,
	isBookmarkSlug,
} from "./bookmarkTarget";
import type { Locale } from "./locale";

export type BookmarkIntent = {
	locator: BookmarkLocator;
	source: "university" | "program";
	faculty?: string;
	anchor?: string;
	label: string;
};

export type ResolvedBookmarkIntent = BookmarkIntent & {
	name: string;
	destination:
		| ReturnType<typeof programLink>
		| {
				to: "/{-$locale}/universities/$uni";
				params: { uni: string; locale?: "en" };
				search: { faculty?: string };
				hash?: string;
		  };
};

declare module "@tanstack/react-router" {
	interface HistoryState {
		bookmarkIntent?: BookmarkIntent;
	}
}

function exactKeys(
	value: object,
	required: readonly string[],
	allowed: readonly string[],
) {
	const actual = Object.keys(value);
	return (
		required.every((key) => actual.includes(key)) &&
		actual.every((key) => allowed.includes(key))
	);
}

function validIntent(value: unknown): value is BookmarkIntent {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	const intent = value as Record<string, unknown>;
	if (
		(intent.source !== "university" && intent.source !== "program") ||
		typeof intent.label !== "string" ||
		intent.label.trim().length === 0 ||
		intent.label.length > 200
	)
		return false;
	if (intent.faculty !== undefined && !isBookmarkSlug(intent.faculty))
		return false;
	if (
		intent.anchor !== undefined &&
		(typeof intent.anchor !== "string" ||
			!/^[A-Za-z0-9_-]+$/.test(intent.anchor))
	)
		return false;
	try {
		assertBookmarkLocator(intent.locator as BookmarkLocator);
	} catch {
		return false;
	}
	const locator = intent.locator as BookmarkLocator;
	if (intent.source === "program" && locator.type !== "program") return false;
	if (
		intent.source === "program" &&
		locator.type === "program" &&
		intent.faculty !== undefined &&
		intent.faculty !== locator.facultySlug
	)
		return false;
	if (
		intent.source === "university" &&
		locator.type === "program" &&
		(!intent.faculty || !intent.anchor)
	)
		return false;
	return exactKeys(
		value,
		["locator", "source", "label"],
		["locator", "source", "faculty", "anchor", "label"],
	);
}

export function resolveBookmarkIntent(
	value: unknown,
	locale: Locale,
): ResolvedBookmarkIntent | undefined {
	if (!validIntent(value)) return undefined;
	const intent = value;
	const locator = intent.locator;
	const university = getUniversityBySlug(locator.universitySlug);
	if (!university) return undefined;

	if (locator.type === "university") {
		if (intent.source !== "university") return undefined;
		if (
			intent.faculty &&
			!university.faculties.some((faculty) => faculty.id === intent.faculty)
		)
			return undefined;
		return {
			...intent,
			name: intent.label,
			destination: {
				to: "/{-$locale}/universities/$uni",
				params: {
					uni: university.slug,
					locale: locale === "en" ? "en" : undefined,
				},
				search: { faculty: intent.faculty },
				hash: intent.anchor,
			},
		};
	}

	const faculty = university.faculties.find(
		(item) => item.id === locator.facultySlug,
	);
	const program = faculty?.programs.find(
		(item) => item.slug === locator.programSlug,
	);
	if (!faculty || !program) return undefined;
	if (intent.source === "program") {
		return {
			...intent,
			name: intent.label,
			destination: programLink(
				locale,
				university.slug,
				faculty.id,
				program.slug,
			),
		};
	}
	if (intent.faculty !== faculty.id) return undefined;
	const expectedAnchor = `program-${program.id}`;
	if (intent.anchor !== expectedAnchor) return undefined;
	return {
		...intent,
		name: intent.label,
		destination: {
			to: "/{-$locale}/universities/$uni",
			params: {
				uni: university.slug,
				locale: locale === "en" ? "en" : undefined,
			},
			search: { faculty: faculty.id },
			hash: expectedAnchor,
		},
	};
}
