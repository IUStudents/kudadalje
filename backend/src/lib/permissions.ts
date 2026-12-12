/** Role -> capability matrix. Single source of truth for permission checks. */

export const ROLES = [
	"user",
	"student",
	"alumni",
	"eif",
	"moderator",
	"admin",
] as const;

export type Role = (typeof ROLES)[number];

export function isRole(value: string): value is Role {
	return (ROLES as readonly string[]).includes(value);
}

/** Roles a guest may self-declare at registration (public roles only). */
export const PUBLIC_SIGNUP_ROLES: readonly Role[] = [
	"user",
	"student",
	"alumni",
	"eif",
];

export const MODERATOR_ROLES: readonly Role[] = ["moderator", "admin"];
export const ADMIN_ROLES: readonly Role[] = ["admin"];

const CAPABILITIES = {
	browseCatalog: "*",
	comparePrograms: "*",
	takeQuiz: "*",
	submitAnonymousFeedback: "*",
	readForum: "*",
	saveQuizResults: ["student", "alumni", "eif"],
	bookmarkPrograms: ["student", "alumni", "eif"],
	postQuestion: ["student", "alumni", "eif"],
	answerQuestion: ["student", "alumni", "eif"],
	moderateForum: ["moderator", "admin"],
	manageCatalog: ["admin"],
	assignAdmins: ["admin"],
} as const satisfies Record<string, readonly string[] | "*">;

export type Capability = keyof typeof CAPABILITIES;

export function can(role: Role, capability: Capability): boolean {
	const allowed = CAPABILITIES[capability];
	if (allowed === "*") return true;
	return (allowed as readonly Role[]).includes(role);
}

export function isModerator(role: Role): boolean {
	return MODERATOR_ROLES.includes(role);
}

export function isAdmin(role: Role): boolean {
	return ADMIN_ROLES.includes(role);
}
