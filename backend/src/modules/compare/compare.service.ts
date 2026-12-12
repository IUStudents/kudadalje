import type { CompareItem } from "../../contracts/catalog.js";
import { NotFoundError } from "../../lib/errors.js";
import type { CompareRepository } from "./compare.repository.js";

/** Read-only program comparison. */
export class CompareService {
	constructor(private repo: CompareRepository) {}

	async compare(ids: string[]): Promise<CompareItem[]> {
		const items = await this.repo.findPrograms(ids);
		if (items.length !== ids.length) {
			const found = new Set(items.map((i) => i.id));
			const missing = ids.filter((id) => !found.has(id));
			throw new NotFoundError(`Programs not found: ${missing.join(", ")}`);
		}
		return items;
	}
}
