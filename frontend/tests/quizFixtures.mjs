// API-shaped recommendations shared by the unit and browser tests.
const program = {
	slug: "racunarstvo",
	name: "Računarstvo i informatika",
	facultySlug: "etf",
	facultyName: "Elektrotehnički fakultet",
	universitySlug: "unsa",
	universityCode: "UNSA",
	universityName: "Univerzitet u Sarajevu",
	teachingLanguage: "bs",
	tuitionBam: null,
	hasBudgetPlaces: true,
	misses: [],
};
const occupation = (slug, name, percent, programs) => ({
	slug,
	name,
	percent,
	strongestType: "I",
	matchedSubjects: ["informatics"],
	programs,
});

export const occupations = [
	occupation("software-developers", "Softverski developeri", 99, [
		program,
		{ ...program, slug: "a", name: "Program A", tuitionBam: 2400 },
		{ ...program, slug: "b", name: "Program B", hasBudgetPlaces: false },
		{
			...program,
			slug: "c",
			name: "Program C",
			universitySlug: "ius",
			universityCode: "IUS",
			teachingLanguage: "en",
			tuitionBam: 16135.6,
			hasBudgetPlaces: false,
			misses: ["institutionType", "language", "budget"],
		},
	]),
	occupation("chemists", "Hemičari", 95, [{ ...program, slug: "hemija" }]),
	occupation("surveyors", "Geodeti", 90, [{ ...program, slug: "geodezija" }]),
];

/** Longest imported names, with a warning on the program that exports show. */
export const longOccupations = [
	"Secondary School Teachers, Except Special and Career/Technical Education",
	"Middle School Teachers, Except Special and Career/Technical Education",
	"Geographic Information Systems Technologists and Technicians",
].map((name, index) =>
	occupation(`long-${index}`, name, 88, [
		{
			...program,
			slug: `long-${index}`,
			name: "Dvopredmetni studij Književnosti naroda Bosne i Hercegovine i bosanski, hrvatski i srpski jezik – nastavnički smjer",
			misses: ["institutionType", "language", "budget"],
		},
	]),
);
