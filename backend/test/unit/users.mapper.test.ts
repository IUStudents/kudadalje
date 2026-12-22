import { describe, expect, it } from "vitest";
import { toDashboardBookmarkPages } from "../../src/modules/users/users.mapper.js";

const id = (value: string) => `00000000-0000-4000-8000-00000000000${value}`;

describe("users dashboard bookmark mapper", () => {
	it("merges bookmark types newest-first with locale and slug fallback", () => {
		const result = toDashboardBookmarkPages(
			{
				universities: [
					{
						universityId: id("1"),
						createdAt: new Date("2026-01-01T00:00:00.000Z"),
						university: {
							slug: "ius",
							universityTranslations: [{ locale: "bs", name: "IUS" }],
						},
					},
				],
				faculties: [
					{
						facultyId: id("2"),
						createdAt: new Date("2026-01-03T00:00:00.000Z"),
						faculty: {
							slug: "engineering",
							facultyTranslations: [{ locale: "en", name: "Engineering" }],
							university: { slug: "ius" },
						},
					},
				],
				programs: [
					{
						programId: id("3"),
						createdAt: new Date("2026-01-02T00:00:00.000Z"),
						program: {
							slug: "cs",
							programTranslations: [],
							faculty: {
								slug: "engineering",
								facultyTranslations: [],
								university: {
									slug: "ius",
									universityTranslations: [],
								},
							},
						},
					},
				],
				total: 3,
			} as never,
			"en",
			1,
			2,
		);

		expect(result.total).toBe(3);
		expect(result.items.map((item) => item.type)).toEqual([
			"faculty",
			"program",
		]);
		expect(result.items[0]?.name).toBe("Engineering");
		expect(result.items[1]?.name).toBe("cs");
	});
});
