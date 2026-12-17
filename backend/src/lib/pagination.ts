/** Offset/limit pagination helpers with a hard page-size cap. */

import { PAGINATION } from "../config/constants.js";

export interface PageParams {
	page?: number;
	pageSize?: number;
}

export interface Page {
	page: number;
	pageSize: number;
	skip: number;
	take: number;
}

export function toPage(params: PageParams): Page {
	const page = Math.max(1, params.page ?? 1);
	const pageSize = Math.min(
		Math.max(1, params.pageSize ?? PAGINATION.DEFAULT_PAGE_SIZE),
		PAGINATION.MAX_PAGE_SIZE,
	);
	return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export interface Paginated<T> {
	items: T[];
	page: number;
	pageSize: number;
	total: number;
}

export function paginated<T>(
	items: T[],
	total: number,
	params: PageParams,
): Paginated<T> {
	const { page, pageSize } = toPage(params);
	return { items, page, pageSize, total };
}
