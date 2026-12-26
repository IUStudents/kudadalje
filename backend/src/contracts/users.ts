import { z } from "zod";
import { passwordSchema } from "./auth.js";
import {
	localeSchema,
	pageParamsSchema,
	slugSchema,
	uuidSchema,
} from "./common.js";

export const profileSchema = z.object({
	id: uuidSchema,
	username: z.string(),
	email: z.email(),
	firstName: z.string(),
	lastName: z.string(),
	role: z.enum(["user", "student", "alumni", "eif", "moderator", "admin"]),
	locale: localeSchema,
	avatarUrl: z.string().nullable(),
	bio: z.string().nullable(),
	universityId: uuidSchema.nullable(),
	facultyId: uuidSchema.nullable(),
	programId: uuidSchema.nullable(),
	graduationYear: z.number().int().nullable(),
	emailVerified: z.boolean(),
	createdAt: z.iso.datetime(),
});

export type Profile = z.infer<typeof profileSchema>;

export const profileParamsSchema = z.object({
	username: z.string().regex(/^[a-zA-Z0-9_]{3,30}$/),
});
export const publicProfileSchema = z.union([
	z.object({ membersOnly: z.literal(true) }),
	z.object({
		membersOnly: z.literal(false),
		profile: profileSchema.pick({
			username: true,
			firstName: true,
			lastName: true,
			role: true,
			bio: true,
			avatarUrl: true,
		}),
	}),
]);

export const updateProfileBodySchema = z.object({
	avatarUrl: z.url().nullable().optional(),
	bio: z.string().max(500).nullable().optional(),
	locale: localeSchema.optional(),
	universityId: uuidSchema.nullable().optional(),
	facultyId: uuidSchema.nullable().optional(),
	programId: uuidSchema.nullable().optional(),
	graduationYear: z.number().int().min(1926).max(2100).nullable().optional(),
});

export type UpdateProfileBody = z.infer<typeof updateProfileBodySchema>;

export const savedQuizStateSchema = z.object({
	quizResults: z.array(
		z.object({
			id: z.string(),
			createdAt: z.iso.datetime(),
			hollandCode: z.string(),
			quizVersion: z.number().int(),
		}),
	),
});

export type SavedQuizState = z.infer<typeof savedQuizStateSchema>;

export const userMeResponseSchema = z.object({
	profile: profileSchema,
	savedQuiz: savedQuizStateSchema,
});

export type UserMeResponse = z.infer<typeof userMeResponseSchema>;

const dashboardStatusSchema = z.enum(["visible", "pending"]);
const dashboardAuthorSchema = z.object({
	id: uuidSchema.nullable(),
	role: profileSchema.shape.role,
});

export const dashboardPostSchema = z.object({
	revision: z.number().int(),
	editedAt: z.iso.datetime().nullable(),
	id: uuidSchema,
	universityId: uuidSchema,
	universitySlug: z.string(),
	title: z.string(),
	body: z.string(),
	status: dashboardStatusSchema,
	replyCount: z.number().int(),
	score: z.number().int(),
	author: dashboardAuthorSchema,
	createdAt: z.string().datetime(),
	lastActivityAt: z.string().datetime(),
	lockedAt: z.string().datetime().nullable(),
	pinnedAt: z.string().datetime().nullable(),
});
export type DashboardPost = z.infer<typeof dashboardPostSchema>;

export const dashboardReplySchema = z.object({
	id: uuidSchema,
	questionId: uuidSchema,
	parentId: uuidSchema.nullable(),
	depth: z.number().int(),
	body: z.string(),
	status: dashboardStatusSchema,
	score: z.number().int(),
	author: dashboardAuthorSchema,
	createdAt: z.string().datetime(),
	question: z.object({
		deletedAt: z.iso.datetime().nullable(),
		id: uuidSchema,
		title: z.string(),
		universitySlug: z.string(),
	}),
});
export type DashboardReply = z.infer<typeof dashboardReplySchema>;

export const dashboardBookmarkSchema = z.object({
	type: z.enum(["university", "faculty", "program"]),
	id: uuidSchema,
	name: z.string(),
	universitySlug: z.string(),
	facultySlug: z.string().nullable(),
	programSlug: z.string().nullable(),
	createdAt: z.string().datetime(),
});
export type DashboardBookmark = z.infer<typeof dashboardBookmarkSchema>;

export const bookmarkKeysQuerySchema = z
	.object({
		universitySlug: slugSchema,
	})
	.strict();
export type BookmarkKeysQuery = z.infer<typeof bookmarkKeysQuerySchema>;

const bookmarkKeysUniversitySchema = z
	.object({
		id: uuidSchema,
		saved: z.boolean(),
	})
	.strict();

const bookmarkKeysProgramSchema = z
	.object({
		facultySlug: slugSchema,
		programSlug: slugSchema,
		id: uuidSchema,
		saved: z.boolean(),
	})
	.strict();

export const bookmarkKeysResponseSchema = z
	.object({
		universitySlug: slugSchema,
		university: bookmarkKeysUniversitySchema,
		programs: z.array(bookmarkKeysProgramSchema),
	})
	.strict();
export type BookmarkKeysResponse = z.infer<typeof bookmarkKeysResponseSchema>;

export const bookmarkTargetSchema = z
	.object({
		type: z.enum(["university", "program"]),
		id: uuidSchema,
	})
	.strict();
export type BookmarkTarget = z.infer<typeof bookmarkTargetSchema>;

export const bookmarkSavedResponseSchema = bookmarkTargetSchema
	.extend({ saved: z.literal(true) })
	.strict();
export type BookmarkSavedResponse = z.infer<typeof bookmarkSavedResponseSchema>;

export const bookmarkRemovedResponseSchema = bookmarkTargetSchema
	.extend({ saved: z.literal(false) })
	.strict();
export type BookmarkRemovedResponse = z.infer<
	typeof bookmarkRemovedResponseSchema
>;

function paginatedSchema<T extends z.ZodType>(item: T) {
	return z.object({
		items: z.array(item),
		page: z.number().int(),
		pageSize: z.number().int(),
		total: z.number().int(),
	});
}

export const dashboardPostsResponseSchema =
	paginatedSchema(dashboardPostSchema);
export const dashboardRepliesResponseSchema =
	paginatedSchema(dashboardReplySchema);
export const dashboardBookmarksResponseSchema = paginatedSchema(
	dashboardBookmarkSchema,
);
export const dashboardQuerySchema = pageParamsSchema;
export const dashboardBookmarksQuerySchema = pageParamsSchema.extend({
	locale: localeSchema.default("bs"),
});
export type DashboardQuery = z.infer<typeof dashboardQuerySchema>;
export type DashboardBookmarksQuery = z.infer<
	typeof dashboardBookmarksQuerySchema
>;
export type PaginatedDashboardPosts = z.infer<
	typeof dashboardPostsResponseSchema
>;
export type PaginatedDashboardReplies = z.infer<
	typeof dashboardRepliesResponseSchema
>;
export type PaginatedDashboardBookmarks = z.infer<
	typeof dashboardBookmarksResponseSchema
>;

const settingsEmailSchema = z.email().max(254);
const settingsRoleSchema = profileSchema.shape.role;
const profilePrefixSchema = z.enum([
	"mr",
	"mrs",
	"ms",
	"prof",
	"assoc_prof",
	"asst_prof",
	"sr_ta",
	"ta",
]);
const settingsStatusSchema = z.enum([
	"pending",
	"active",
	"suspended",
	"deactivated",
]);
const visibilitySchema = z.enum(["public", "members"]);
const supportedTimeZones = new Set([
	"UTC",
	...Intl.supportedValuesOf("timeZone"),
]);
const timeZoneSchema = z
	.string()
	.trim()
	.refine(
		(value) => supportedTimeZones.has(value),
		"timeZone must be a supported IANA timezone",
	);
const nullableTextInput = (max: number) =>
	z.preprocess(
		(value) => (typeof value === "string" ? value.trim() || null : value),
		z.union([z.string().max(max), z.null()]).optional(),
	);
const nullableEmailInput = z.preprocess(
	(value) =>
		typeof value === "string" ? value.trim().toLowerCase() || null : value,
	z.union([settingsEmailSchema, z.null()]).optional(),
);
const nullableTimeZoneInput = z.preprocess(
	(value) => (typeof value === "string" ? value.trim() || null : value),
	z.union([timeZoneSchema, z.null()]).optional(),
);
const timeSchema = z
	.string()
	.regex(/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/, "time must use HH:mm format");

export const settingsProfileLinkSchema = z.object({
	position: z.number().int().min(0).max(32767),
	serviceKey: z.string().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/),
	href: z.url().trim().min(1).max(512),
});

export const settingsProfileLinkServiceSchema = z.object({
	key: z.string().regex(/^[a-z0-9][a-z0-9_-]{0,63}$/),
	name: z.string().trim().min(1).max(100),
});

export const settingsProfileLinksSchema = z
	.array(settingsProfileLinkSchema)
	.max(3)
	.superRefine((links, ctx) => {
		const positions = new Set<number>();
		for (const [index, link] of links.entries()) {
			if (positions.has(link.position)) {
				ctx.addIssue({
					code: "custom",
					path: [index, "position"],
					message: "link positions must be unique",
				});
			}
			positions.add(link.position);
			if (link.position !== index) {
				ctx.addIssue({
					code: "custom",
					path: [index, "position"],
					message: "link positions must be contiguous and start at zero",
				});
			}
		}
	});

export const settingsProfileResponseSchema = z.object({
	username: z.string(),
	role: settingsRoleSchema,
	firstName: z.string(),
	lastName: z.string(),
	avatarUrl: z.url().nullable(),
	bio: z.string().nullable(),
	job: z.string().nullable(),
	workplace: z.string().nullable(),
	prefix: profilePrefixSchema.nullable(),
	title: z.string().nullable(),
	locale: localeSchema,
	timeZone: timeZoneSchema.nullable(),
	links: z.array(settingsProfileLinkSchema),
	linkServices: z.array(settingsProfileLinkServiceSchema),
});
export type SettingsProfileResponse = z.infer<
	typeof settingsProfileResponseSchema
>;

export const settingsProfilePatchBodySchema = z
	.object({
		firstName: z.string().trim().min(1).max(50).optional(),
		lastName: z.string().trim().min(1).max(50).optional(),
		avatarUrl: z.preprocess(
			(value) => (typeof value === "string" ? value.trim() || null : value),
			z.union([z.url().max(2048), z.null()]).optional(),
		),
		bio: nullableTextInput(500),
		job: nullableTextInput(100),
		workplace: nullableTextInput(150),
		prefix: z.union([profilePrefixSchema, z.null()]).optional(),
		title: nullableTextInput(100),
		locale: localeSchema.optional(),
		timeZone: nullableTimeZoneInput,
		links: settingsProfileLinksSchema.optional(),
	})
	.strip();
export type SettingsProfilePatchBody = z.infer<
	typeof settingsProfilePatchBodySchema
>;

export const pendingEmailSchema = z.object({
	address: settingsEmailSchema,
	verificationRequired: z.literal(true),
});

export const settingsAccountResponseSchema = z.object({
	email: settingsEmailSchema,
	emailVerified: z.boolean(),
	pendingEmail: pendingEmailSchema.nullable(),
	visibility: visibilitySchema,
	status: settingsStatusSchema,
	isDeactivated: z.boolean(),
	deactivatedAt: z.iso.datetime().nullable(),
	hasPassword: z.boolean(),
	createdAt: z.iso.datetime(),
});
export type SettingsAccountResponse = z.infer<
	typeof settingsAccountResponseSchema
>;

export const settingsAccountPatchBodySchema = z
	.object({
		visibility: visibilitySchema.optional(),
		requestedEmail: nullableEmailInput,
	})
	.strip();
export type SettingsAccountPatchBody = z.infer<
	typeof settingsAccountPatchBodySchema
>;

const notificationValuesSchema = z.object({
	enabled: z.boolean(),
	logins: z.boolean(),
	updates: z.boolean(),
	marketing: z.boolean(),
	mentions: z.boolean(),
	universities: z.boolean(),
	quiet: z.boolean(),
	from: timeSchema,
	until: timeSchema,
});

export const notificationSettingsDefaultsSchema = z.object({
	enabled: z.literal(true),
	logins: z.literal(true),
	updates: z.literal(true),
	marketing: z.literal(false),
	mentions: z.literal(true),
	universities: z.literal(true),
	quiet: z.literal(false),
	from: z.literal("22:00"),
	until: z.literal("08:00"),
});

export const settingsNotificationsResponseSchema =
	notificationValuesSchema.extend({
		effectiveTimeZone: timeZoneSchema,
	});
export type SettingsNotificationsResponse = z.infer<
	typeof settingsNotificationsResponseSchema
>;

export const settingsNotificationsPatchBodySchema = z
	.object({
		enabled: z.boolean().optional(),
		logins: z.boolean().optional(),
		updates: z.boolean().optional(),
		marketing: z.boolean().optional(),
		mentions: z.boolean().optional(),
		universities: z.boolean().optional(),
		quiet: z.boolean().optional(),
		from: timeSchema.optional(),
		until: timeSchema.optional(),
	})
	.superRefine((body, ctx) => {
		if (body.quiet && body.from && body.until && body.from === body.until) {
			ctx.addIssue({
				code: "custom",
				path: ["until"],
				message:
					"quiet-hour start and end must differ when quiet hours are enabled",
			});
		}
	})
	.strip();
export type SettingsNotificationsPatchBody = z.infer<
	typeof settingsNotificationsPatchBodySchema
>;

export const safeSessionIdSchema = z
	.string()
	.regex(/^[A-Za-z0-9_-]{16,128}$/, "invalid public session id");

export const revokeSessionParamsSchema = z.object({
	sessionId: safeSessionIdSchema,
});

export const settingsSessionSchema = z.object({
	id: safeSessionIdSchema,
	device: z.string().min(1).max(120),
	location: z.string().max(160).nullable(),
	lastActivityAt: z.iso.datetime(),
	createdAt: z.iso.datetime(),
	current: z.boolean(),
});

export const settingsLoginEventSchema = z.object({
	eventAt: z.iso.datetime(),
	device: z.string().max(120).nullable(),
	location: z.string().max(160).nullable(),
	eventType: z.enum(["login_success", "login_failure", "register"]),
	success: z.boolean(),
});

export const settingsTwoFactorSchema = z.object({
	available: z.literal(false),
	status: z.literal("unavailable"),
	enabled: z.literal(false),
});

export const settingsSecurityResponseSchema = z.object({
	sessions: z.array(settingsSessionSchema),
	recentLoginEvents: z.array(settingsLoginEventSchema),
	twoFactor: settingsTwoFactorSchema,
	canRevokeAll: z.boolean(),
});
export type SettingsSecurityResponse = z.infer<
	typeof settingsSecurityResponseSchema
>;

export const settingsAggregateResponseSchema = z.object({
	profile: settingsProfileResponseSchema,
	account: settingsAccountResponseSchema,
	security: settingsSecurityResponseSchema,
	notifications: settingsNotificationsResponseSchema,
});
export type SettingsAggregateResponse = z.infer<
	typeof settingsAggregateResponseSchema
>;

export const settingsPatchErrorCodeSchema = z.enum([
	"validation_error",
	"conflict",
	"unauthorized",
	"forbidden",
	"not_found",
]);

export const settingsPatchErrorSchema = z.object({
	error: z.object({
		code: settingsPatchErrorCodeSchema,
		message: z.string(),
		field: z.string().optional(),
		details: z.record(z.string(), z.unknown()).optional(),
	}),
});
export type SettingsPatchError = z.infer<typeof settingsPatchErrorSchema>;

export const revokeSessionBodySchema = z.object({
	sessionId: safeSessionIdSchema,
});
export type RevokeSessionBody = z.infer<typeof revokeSessionBodySchema>;

export const revokeAllSessionsBodySchema = z.object({}).strip();

export const revokeSessionResponseSchema = z.object({
	revoked: z.literal(true),
	sessionId: safeSessionIdSchema,
});

export const revokeAllSessionsResponseSchema = z.object({
	revoked: z.literal(true),
	revokedCount: z.number().int().nonnegative(),
	currentSessionRevoked: z.literal(true),
});

export const settingsActionAcknowledgementSchema = z.object({
	accepted: z.literal(true),
});

export const settingsDeactivationResponseSchema = z.object({
	deactivated: z.literal(true),
});

export const settingsDeletionResponseSchema = z.object({
	deleted: z.literal(true),
});

export const settingsExportResponseSchema = z.string();
export type SettingsExportResponse = z.infer<
	typeof settingsExportResponseSchema
>;

export const changePasswordBodySchema = z
	.object({
		currentPassword: z.string().min(1).max(128),
		newPassword: passwordSchema,
		revokeOtherSessions: z.boolean().default(true),
	})
	.refine((body) => body.currentPassword !== body.newPassword, {
		path: ["newPassword"],
		message: "new password must differ from current password",
	});
export type ChangePasswordBody = z.infer<typeof changePasswordBodySchema>;

export const changePasswordResponseSchema = z.object({
	changed: z.literal(true),
	otherSessionsRevoked: z.boolean(),
});

export const verifyEmailChangeBodySchema = z.object({
	token: z.string().min(1).max(256),
});

export const verifyEmailChangeResponseSchema = z.object({
	verified: z.literal(true),
	email: settingsEmailSchema,
});
