import type { DashboardBookmark } from "./api";

const uuidPattern =
	/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type BookmarkType = "university" | "program";

export type BookmarkLocator =
	| { type: "university"; universitySlug: string }
	| {
			type: "program";
			universitySlug: string;
			facultySlug: string;
			programSlug: string;
	  };

export interface BookmarkTarget {
	type: BookmarkType;
	id: string;
}

export interface BookmarkKeysUniversity {
	id: string;
	saved: boolean;
}

export interface BookmarkKeysProgram {
	facultySlug: string;
	programSlug: string;
	id: string;
	saved: boolean;
}

export interface BookmarkKeysResponse {
	universitySlug: string;
	university: BookmarkKeysUniversity;
	programs: BookmarkKeysProgram[];
}

export type BookmarkResolution =
	| {
			status: "ready";
			target: BookmarkTarget;
			saved: boolean;
			key: string;
	  }
	| { status: "unavailable" };

export function isBookmarkUuid(value: unknown): value is string {
	return typeof value === "string" && uuidPattern.test(value);
}

export function isBookmarkSlug(value: unknown): value is string {
	return typeof value === "string" && slugPattern.test(value);
}

function protocolError(message: string): Error {
	return new Error(`Invalid bookmark response: ${message}`);
}

function exactObject(value: unknown, keys: readonly string[]): boolean {
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	const actual = Object.keys(value).sort();
	return (
		actual.length === keys.length &&
		actual.every((key, index) => key === [...keys].sort()[index])
	);
}

function validLocator(locator: BookmarkLocator): boolean {
	if (!locator || typeof locator !== "object") return false;
	if (!isBookmarkSlug(locator.universitySlug)) return false;
	if (locator.type === "university")
		return exactObject(locator, ["type", "universitySlug"]);
	return (
		locator.type === "program" &&
		isBookmarkSlug(locator.facultySlug) &&
		isBookmarkSlug(locator.programSlug) &&
		exactObject(locator, [
			"type",
			"universitySlug",
			"facultySlug",
			"programSlug",
		])
	);
}

function validTarget(target: BookmarkTarget): boolean {
	return (
		!!target &&
		exactObject(target, ["type", "id"]) &&
		(target.type === "university" || target.type === "program") &&
		isBookmarkUuid(target.id)
	);
}

export function assertBookmarkLocator(locator: BookmarkLocator): void {
	if (!validLocator(locator)) throw protocolError("invalid bookmark locator");
}

export function assertBookmarkSlug(slug: string): void {
	if (!isBookmarkSlug(slug)) throw protocolError("invalid bookmark slug");
}

export function assertBookmarkTarget(target: BookmarkTarget): void {
	if (!validTarget(target)) throw protocolError("invalid bookmark target");
}

export function bookmarkTargetKey(target: BookmarkTarget): string {
	assertBookmarkTarget(target);
	return `${target.type}:${target.id}`;
}

export function bookmarkLocatorKey(locator: BookmarkLocator): string {
	assertBookmarkLocator(locator);
	return locator.type === "university"
		? `university:${locator.universitySlug}`
		: `program:${locator.universitySlug}:${locator.facultySlug}:${locator.programSlug}`;
}

export function bookmarkQueryKey(ownerId: string, locator: BookmarkLocator) {
	assertBookmarkLocator(locator);
	if (!isBookmarkUuid(ownerId)) throw protocolError("invalid owner id");
	return ["bookmarks", "keys", ownerId, bookmarkLocatorKey(locator)] as const;
}

export function bookmarkPendingKey(ownerId: string, target: BookmarkTarget) {
	return ["bookmarks", "pending", ownerId, bookmarkTargetKey(target)] as const;
}

function decodeUniversity(value: unknown): BookmarkKeysUniversity {
	if (
		!exactObject(value, ["id", "saved"]) ||
		!isBookmarkUuid((value as BookmarkKeysUniversity).id) ||
		typeof (value as BookmarkKeysUniversity).saved !== "boolean"
	)
		throw protocolError("invalid university status");
	return value as BookmarkKeysUniversity;
}

function decodeProgram(value: unknown): BookmarkKeysProgram {
	if (
		!exactObject(value, ["facultySlug", "programSlug", "id", "saved"]) ||
		!isBookmarkSlug((value as BookmarkKeysProgram).facultySlug) ||
		!isBookmarkSlug((value as BookmarkKeysProgram).programSlug) ||
		!isBookmarkUuid((value as BookmarkKeysProgram).id) ||
		typeof (value as BookmarkKeysProgram).saved !== "boolean"
	)
		throw protocolError("invalid program status");
	return value as BookmarkKeysProgram;
}

export function decodeBookmarkKeys(
	value: unknown,
	requestedUniversitySlug: string,
): BookmarkKeysResponse {
	if (!isBookmarkSlug(requestedUniversitySlug))
		throw protocolError("invalid requested university slug");
	if (
		!exactObject(value, ["universitySlug", "university", "programs"]) ||
		(value as BookmarkKeysResponse).universitySlug !==
			requestedUniversitySlug ||
		!Array.isArray((value as BookmarkKeysResponse).programs)
	)
		throw protocolError("university status does not match request");

	const university = decodeUniversity(
		(value as BookmarkKeysResponse).university,
	);
	const programs = (value as BookmarkKeysResponse).programs.map(decodeProgram);
	const tuples = new Set<string>();
	const ids = new Set<string>();
	for (const program of programs) {
		const tuple = `${program.facultySlug}\u0000${program.programSlug}`;
		if (tuples.has(tuple) || ids.has(program.id))
			throw protocolError("duplicate program identity");
		tuples.add(tuple);
		ids.add(program.id);
	}
	return {
		universitySlug: requestedUniversitySlug,
		university,
		programs,
	};
}

export function decodeBookmarkWriteResponse(
	value: unknown,
	expected: BookmarkTarget,
	saved: boolean,
): BookmarkTarget & { saved: boolean } {
	assertBookmarkTarget(expected);
	if (
		!exactObject(value, ["type", "id", "saved"]) ||
		(value as { type: unknown }).type !== expected.type ||
		(value as { id: unknown }).id !== expected.id ||
		(value as { saved: unknown }).saved !== saved
	)
		throw protocolError("write response does not echo the requested state");
	return value as BookmarkTarget & { saved: boolean };
}

export function resolveBookmark(
	locator: BookmarkLocator,
	response: BookmarkKeysResponse,
): BookmarkResolution {
	assertBookmarkLocator(locator);
	if (response.universitySlug !== locator.universitySlug)
		return { status: "unavailable" };
	if (locator.type === "university") {
		const target = { type: "university" as const, id: response.university.id };
		return {
			status: "ready",
			target,
			saved: response.university.saved,
			key: bookmarkTargetKey(target),
		};
	}
	const program = response.programs.find(
		(item) =>
			item.facultySlug === locator.facultySlug &&
			item.programSlug === locator.programSlug,
	);
	if (!program) return { status: "unavailable" };
	const target = { type: "program" as const, id: program.id };
	return {
		status: "ready",
		target,
		saved: program.saved,
		key: bookmarkTargetKey(target),
	};
}

export function dashboardBookmarkTarget(
	bookmark: DashboardBookmark,
): BookmarkTarget | undefined {
	if (bookmark.type === "faculty") return undefined;
	if (
		(bookmark.type !== "university" && bookmark.type !== "program") ||
		!isBookmarkUuid(bookmark.id)
	)
		return undefined;
	return { type: bookmark.type, id: bookmark.id };
}

export function updateBookmarkKeys(
	response: BookmarkKeysResponse,
	target: BookmarkTarget,
	saved: boolean,
): BookmarkKeysResponse {
	assertBookmarkTarget(target);
	if (target.type === "university") {
		if (response.university.id !== target.id) return response;
		return { ...response, university: { ...response.university, saved } };
	}
	return {
		...response,
		programs: response.programs.map((program) =>
			program.id === target.id ? { ...program, saved } : program,
		),
	};
}
