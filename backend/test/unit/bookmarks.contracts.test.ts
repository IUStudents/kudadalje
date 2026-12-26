import { describe, expect, it } from "vitest";
import {
	bookmarkKeysQuerySchema,
	bookmarkKeysResponseSchema,
	bookmarkRemovedResponseSchema,
	bookmarkSavedResponseSchema,
	bookmarkTargetSchema,
	dashboardBookmarksQuerySchema,
	dashboardBookmarksResponseSchema,
} from "../../src/contracts/users.js";

const universityId = "11111111-1111-4111-8111-111111111111";
const programOneId = "22222222-2222-4222-8222-222222222222";
const programTwoId = "33333333-3333-4333-8333-333333333333";
const createdAt = "2026-12-25T12:00:00.000Z";

describe("bookmark contracts", () => {
	it("parses university status with saved and unsaved programs", () => {
		expect(
			bookmarkKeysResponseSchema.parse({
				universitySlug: "unsa",
				university: { id: universityId, saved: true },
				programs: [
					{
						facultySlug: "etf",
						programSlug: "racunarstvo",
						id: programOneId,
						saved: true,
					},
					{
						facultySlug: "pmf",
						programSlug: "racunarstvo",
						id: programTwoId,
						saved: false,
					},
				],
			}),
		).toEqual({
			universitySlug: "unsa",
			university: { id: universityId, saved: true },
			programs: [
				{
					facultySlug: "etf",
					programSlug: "racunarstvo",
					id: programOneId,
					saved: true,
				},
				{
					facultySlug: "pmf",
					programSlug: "racunarstvo",
					id: programTwoId,
					saved: false,
				},
			],
		});

		expect(
			bookmarkKeysResponseSchema.parse({
				universitySlug: "unsa",
				university: { id: universityId, saved: false },
				programs: [],
			}),
		).toEqual({
			universitySlug: "unsa",
			university: { id: universityId, saved: false },
			programs: [],
		});
	});

	it("parses both write targets and exact write results", () => {
		for (const target of [
			{ type: "university", id: universityId },
			{ type: "program", id: programOneId },
		] as const) {
			expect(bookmarkTargetSchema.parse(target)).toEqual(target);
			expect(
				bookmarkSavedResponseSchema.parse({ ...target, saved: true }),
			).toEqual({ ...target, saved: true });
			expect(
				bookmarkRemovedResponseSchema.parse({ ...target, saved: false }),
			).toEqual({ ...target, saved: false });
		}
	});

	it("keeps the legacy faculty dashboard row and bs query default", () => {
		expect(dashboardBookmarksQuerySchema.parse({ page: "1" })).toEqual({
			page: 1,
			pageSize: 20,
			locale: "bs",
		});
		expect(
			dashboardBookmarksResponseSchema.parse({
				items: [
					{
						type: "faculty",
						id: universityId,
						name: "Elektrotehnicki fakultet",
						universitySlug: "unsa",
						facultySlug: "etf",
						programSlug: null,
						createdAt,
					},
				],
				page: 1,
				pageSize: 20,
				total: 1,
			}),
		).toHaveProperty("items[0].type", "faculty");
	});

	it("rejects malformed, incomplete, and extra bookmark inputs", () => {
		for (const value of [
			{},
			{ universitySlug: "" },
			{ universitySlug: "unsa/etf" },
			{ universitySlug: "UNSA" },
			{ universitySlug: "unsa", userId: universityId },
		]) {
			expect(bookmarkKeysQuerySchema.safeParse(value).success).toBe(false);
		}

		for (const value of [
			{ type: "university" },
			{ type: "university", id: "not-a-uuid" },
			{ type: "university", id: "UNSA:etf:racunarstvo" },
			{ type: "faculty", id: universityId },
			{ type: "offering", id: universityId },
			{ type: "program", id: programOneId, userId: universityId },
			{ type: "program", id: programOneId, saved: false },
		]) {
			expect(bookmarkTargetSchema.safeParse(value).success).toBe(false);
		}
	});

	it("rejects invalid status response shapes and result literals", () => {
		expect(
			bookmarkKeysResponseSchema.safeParse({
				universitySlug: "unsa",
				university: { id: universityId, saved: "false" },
				programs: [],
			}).success,
		).toBe(false);
		expect(
			bookmarkKeysResponseSchema.safeParse({
				universitySlug: "unsa",
				university: { id: universityId, saved: false },
				programs: [
					{
						programSlug: "racunarstvo",
						id: programOneId,
						saved: false,
					},
				],
			}).success,
		).toBe(false);
		expect(
			bookmarkKeysResponseSchema.safeParse({
				universitySlug: "unsa",
				university: { id: universityId, saved: false, extra: true },
				programs: [],
			}).success,
		).toBe(false);
		expect(
			bookmarkSavedResponseSchema.safeParse({
				type: "program",
				id: programOneId,
				saved: false,
			}).success,
		).toBe(false);
		expect(
			bookmarkRemovedResponseSchema.safeParse({
				type: "program",
				id: programOneId,
				saved: true,
			}).success,
		).toBe(false);
	});
});
