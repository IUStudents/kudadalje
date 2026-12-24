/** Fills `{name}` placeholders in a translation string. */
export function formatMessage(
	template: string,
	values: Record<string, string | number>,
): string {
	return template.replace(/\{(\w+)\}/g, (match, key: string) => {
		const value = values[key];
		return value === undefined ? match : String(value);
	});
}

/** Fills in what is known about the cost, or returns undefined. */
export function formatTuition(
	copy: { yearly: string; budgetPlaces: string; both: string },
	program: { tuitionBam: number | null; hasBudgetPlaces: boolean },
	locale: "bs" | "en",
): string | undefined {
	const { tuitionBam, hasBudgetPlaces } = program;
	if (tuitionBam === null)
		return hasBudgetPlaces ? copy.budgetPlaces : undefined;
	return formatMessage(hasBudgetPlaces ? copy.both : copy.yearly, {
		// Chrome has no Bosnian number data and would print 6,000 for 6.000.
		amount: new Intl.NumberFormat(locale === "bs" ? "de" : "en", {
			maximumFractionDigits: 0,
		}).format(tuitionBam),
	});
}
