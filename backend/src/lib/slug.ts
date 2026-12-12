/** Slug helpers mirroring the slug CHECK constraints in the init migration. */

export const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const SLUG_MAX_LEN = 120;

export function isValidSlug(value: string): boolean {
	return SLUG_REGEX.test(value) && value.length <= SLUG_MAX_LEN;
}

export function toSlug(value: string): string {
	return value
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/dj/g, "d")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, SLUG_MAX_LEN);
}
