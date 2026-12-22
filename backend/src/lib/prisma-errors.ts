import { Prisma } from "../generated/prisma/client.js";
import { BadRequestError, ConflictError, NotFoundError } from "./errors.js";

/**
 * Map Prisma runtime errors to AppError so repositories never leak driver errors.
 * P2002 unique constraint -> 409, P2025 record not found -> 404.
 */
export function toAppError(err: unknown): never {
	if (err instanceof Prisma.PrismaClientKnownRequestError) {
		if (err.code === "P2002") {
			const target = (err.meta?.target as string[] | undefined)?.join(", ");
			throw new ConflictError(
				target
					? `Unique constraint violated on: ${target}`
					: "Unique constraint violated",
				{ target: err.meta?.target },
			);
		}
		if (err.code === "P2025") {
			throw new NotFoundError("Record not found");
		}
		if (err.code === "P2003") {
			throw new BadRequestError(
				"Referenced profile entity does not exist",
				"invalid_profile_reference",
			);
		}
	}
	throw err;
}
