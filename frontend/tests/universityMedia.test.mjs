import assert from "node:assert/strict";
import { test } from "node:test";
import {
	hasFileExtension,
	isSafeMediaUrl,
	resolveUniversityMedia,
} from "../src/lib/universityMedia.ts";

test("resolveUniversityMedia serves explicit logo extensions directly and resolves extensionless logos to avif -> webp", () => {
	assert.deepEqual(resolveUniversityMedia("/assets/unsa/logo.svg", "logo"), {
		sources: [],
		fallbackSrc: "/assets/unsa/logo.svg",
	});
	assert.deepEqual(
		resolveUniversityMedia("/assets/ssst/logo.svg?v=2", "logo"),
		{
			sources: [],
			fallbackSrc: "/assets/ssst/logo.svg?v=2",
		},
	);
	assert.deepEqual(resolveUniversityMedia("/assets/ius/logo", "logo"), {
		sources: [{ type: "image/avif", srcSet: "/assets/ius/logo.avif" }],
		fallbackSrc: "/assets/ius/logo.webp",
	});
	assert.deepEqual(
		resolveUniversityMedia(
			"https://kudadalje.info/assets/ibu/logo?v=1",
			"logo",
		),
		{
			sources: [
				{
					type: "image/avif",
					srcSet: "https://kudadalje.info/assets/ibu/logo.avif?v=1",
				},
			],
			fallbackSrc: "https://kudadalje.info/assets/ibu/logo.webp?v=1",
		},
	);
});

test("resolveUniversityMedia resolves extensionless backdrops in avif -> webp -> jpg hierarchy", () => {
	assert.deepEqual(
		resolveUniversityMedia("/assets/unsa/backdrop", "backdrop"),
		{
			sources: [
				{ type: "image/avif", srcSet: "/assets/unsa/backdrop.avif" },
				{ type: "image/webp", srcSet: "/assets/unsa/backdrop.webp" },
			],
			fallbackSrc: "/assets/unsa/backdrop.jpg",
		},
	);
	assert.deepEqual(
		resolveUniversityMedia("/assets/ssst/backdrop?rev=3", "backdrop"),
		{
			sources: [
				{ type: "image/avif", srcSet: "/assets/ssst/backdrop.avif?rev=3" },
				{ type: "image/webp", srcSet: "/assets/ssst/backdrop.webp?rev=3" },
			],
			fallbackSrc: "/assets/ssst/backdrop.jpg?rev=3",
		},
	);
	assert.deepEqual(
		resolveUniversityMedia("/assets/custom/campus.webp", "backdrop"),
		{
			sources: [],
			fallbackSrc: "/assets/custom/campus.webp",
		},
	);
});

test("media URL safety rejects unsafe, empty, or trailing-slash URLs and handles folder dots", () => {
	assert.equal(hasFileExtension("/assets/v1.2/logo"), false);
	assert.equal(hasFileExtension("/assets/unsa/logo.svg"), true);
	for (const bad of [
		null,
		undefined,
		"",
		"   ",
		"//evil.example/logo.svg",
		"javascript:alert(1)",
		"data:image/svg+xml,<svg/>",
		"/assets/ius/",
	]) {
		assert.equal(isSafeMediaUrl(bad), false);
		assert.equal(resolveUniversityMedia(bad, "logo"), null);
		assert.equal(resolveUniversityMedia(bad, "backdrop"), null);
	}
});
