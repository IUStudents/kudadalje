import type { Locale } from "../lib/i18n";
import { getTranslations } from "../lib/i18n";

export type CellTone = "alt" | "sage" | "bg";

export type ComparisonColumn = {
	label: string;
	tone: CellTone;
};

export type ComparisonRow = {
	label: string;
	values: string[];
	highlightIndex?: number;
};

export type ComparisonPreviewData = {
	chip: string;
	title: string;
	subtitle: string;
	footnote: string;
	heading: string;
	columns: ComparisonColumn[];
	rows: ComparisonRow[];
};

// TODO (spec Q9): static sample data, replace with the Catalog API once it exists.
export function getComparisonPreview(
	locale: Locale = "en",
): ComparisonPreviewData {
	const t = getTranslations(locale).home.comparison;
	const v = t.values;

	return {
		heading: t.heading,
		chip: t.chip,
		title: t.title,
		subtitle: t.subtitle,
		footnote: t.footnote,
		columns: [
			{ label: t.columns.privateOne, tone: "alt" },
			{ label: t.columns.privateTwo, tone: "alt" },
			{ label: t.columns.public, tone: "sage" },
		],
		rows: [
			{
				label: t.rows.entranceExam,
				values: [v.yes, v.no, v.yes],
				highlightIndex: 2,
			},
			{ label: t.rows.language, values: [v.english, v.english, v.bosnian] },
			{
				label: t.rows.duration,
				values: [v.durationThreeTwo, v.durationFourOne, v.durationThreeTwo],
			},
			{
				label: t.rows.tuition,
				values: [v.tuitionPrivateOne, v.tuitionPrivateTwo, v.tuitionPublic],
				highlightIndex: 1,
			},
		],
	};
}
