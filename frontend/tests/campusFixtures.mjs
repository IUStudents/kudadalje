// Synthetic geometry for the isolated test harness only.
const evidence = {
	source: "Synthetic fixture",
	permission: "Tests only",
	reviewer: "Test",
	reviewedOn: "2026-12-20",
	site: "test/east",
};
export const east = {
	id: "east",
	name: { bs: "Istok", en: "East" },
	address: { bs: "Testna ulica 1", en: "Test Street 1" },
	entrance: { lat: 12.5, lng: -30.25 },
	evidence,
};
export const outline = {
	type: "MultiPolygon",
	site: "test/west",
	coordinates: [
		[
			[
				[-40, 11],
				[-35, 11],
				[-35, 16],
				[-40, 16],
				[-40, 11],
			],
			[
				[-39, 12],
				[-38, 12],
				[-38, 13],
				[-39, 13],
				[-39, 12],
			],
		],
		[
			[
				[-34, 14],
				[-33, 14],
				[-33, 15],
				[-34, 14],
			],
		],
	],
};
export const west = {
	id: "west",
	name: { bs: "Zapad", en: "West" },
	address: { bs: "Testna ulica 2", en: "Test Street 2" },
	entrance: { lat: 11, lng: -36 },
	evidence: { ...evidence, site: outline.site },
	boundary: {
		evidence: { ...evidence, site: outline.site, credit: "Test outline" },
		load: async () => outline,
	},
};
