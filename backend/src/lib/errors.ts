/** AppError classes. Repositories throw these; routes never see raw Prisma errors. */

export class AppError extends Error {
	readonly statusCode: number;
	readonly code: string;
	readonly details?: unknown;

	constructor(
		message: string,
		statusCode: number,
		code: string,
		details?: unknown,
	) {
		super(message);
		this.name = new.target.name;
		this.statusCode = statusCode;
		this.code = code;
		if (details !== undefined) this.details = details;
	}
}

export class BadRequestError extends AppError {
	constructor(
		message = "Bad request",
		code = "bad_request",
		details?: unknown,
	) {
		super(message, 400, code, details);
	}
}

export class UnauthorizedError extends AppError {
	constructor(message = "Authentication required", code = "unauthorized") {
		super(message, 401, code);
	}
}

export class ForbiddenError extends AppError {
	constructor(message = "Insufficient permissions", code = "forbidden") {
		super(message, 403, code);
	}
}

export class LockedError extends AppError {
	constructor(message = "Account is suspended", code = "account_suspended") {
		super(message, 423, code);
	}
}

export class NotFoundError extends AppError {
	constructor(message = "Not found", code = "not_found") {
		super(message, 404, code);
	}
}

export class ConflictError extends AppError {
	constructor(
		message = "Conflict",
		details?: { code?: string; field?: string } | unknown,
	) {
		const conflictDetails =
			details && typeof details === "object"
				? (details as { code?: unknown; field?: unknown })
				: undefined;
		const code =
			typeof conflictDetails?.code === "string"
				? conflictDetails.code
				: "conflict";
		super(message, 409, code, details);
	}
}

export class UnprocessableError extends AppError {
	constructor(message = "Validation failed", details?: unknown) {
		super(message, 422, "unprocessable", details);
	}
}

export class TooManyRequestsError extends AppError {
	constructor(message = "Too many requests") {
		super(message, 429, "too_many_requests");
	}
}

export class InternalError extends AppError {
	constructor(message = "Internal server error") {
		super(message, 500, "internal_error");
	}
}

export function isAppError(err: unknown): err is AppError {
	return err instanceof AppError;
}
