import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
	bookmarkKeysQuerySchema,
	bookmarkKeysResponseSchema,
	bookmarkRemovedResponseSchema,
	bookmarkSavedResponseSchema,
	bookmarkTargetSchema,
	changePasswordBodySchema,
	changePasswordResponseSchema,
	dashboardBookmarksQuerySchema,
	dashboardBookmarksResponseSchema,
	dashboardPostsResponseSchema,
	dashboardQuerySchema,
	dashboardRepliesResponseSchema,
	profileParamsSchema,
	profileSchema,
	publicProfileSchema,
	revokeAllSessionsResponseSchema,
	revokeSessionParamsSchema,
	revokeSessionResponseSchema,
	settingsAccountPatchBodySchema,
	settingsAccountResponseSchema,
	settingsAggregateResponseSchema,
	settingsDeactivationResponseSchema,
	settingsDeletionResponseSchema,
	settingsExportResponseSchema,
	settingsNotificationsPatchBodySchema,
	settingsNotificationsResponseSchema,
	settingsProfilePatchBodySchema,
	settingsProfileResponseSchema,
	settingsSecurityResponseSchema,
	updateProfileBodySchema,
	userMeResponseSchema,
} from "../../contracts/users.js";
import { BadRequestError, UnauthorizedError } from "../../lib/errors.js";
import { createMailClient } from "../../lib/mail.js";
import { UsersRepository } from "./users.repository.js";
import { UsersService } from "./users.service.js";

function getPrincipal(req: FastifyRequest) {
	if (!req.principal) throw new UnauthorizedError();
	return req.principal;
}

function createUsersService(req: FastifyRequest, withEmailDelivery = false) {
	const env = req.server.env;
	if (!withEmailDelivery || !env) {
		return new UsersService(
			new UsersRepository(req.server.prisma, req.server.sessions),
		);
	}
	const mail = createMailClient(env);
	return new UsersService(
		new UsersRepository(req.server.prisma, req.server.sessions),
		{
			...(env.APP_PUBLIC_URL ? { publicUrl: env.APP_PUBLIC_URL } : {}),
			sendEmailChangeVerification: (message) =>
				mail.sendEmailChangeVerification(message),
			logMailFailure: () =>
				req.log.warn(
					{ event: "email_change_verification_failed" },
					"email change verification delivery failed",
				),
		},
	);
}

function clearAuthCookies(req: FastifyRequest, reply: FastifyReply) {
	reply.clearCookie(req.server.env.SESSION_COOKIE_NAME, { path: "/" });
	reply.clearCookie("auth_token", { path: "/" });
}

export const usersRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();
	typed.get(
		"/profile/:username",
		{
			schema: {
				params: profileParamsSchema,
				response: { 200: publicProfileSchema },
			},
		},
		async (req, reply) => {
			reply.header("Cache-Control", "private, no-store");
			if (req.session) await app.requireAuth(req, reply);
			return createUsersService(req).getPublicProfile(
				req.params.username,
				!!req.principal,
			);
		},
	);

	typed.get(
		"/me/settings",
		{
			schema: { response: { 200: settingsAggregateResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = getPrincipal(req);
			return createUsersService(req).getSettingsAggregate(
				principal.userId,
				req.session?.id,
			);
		},
	);

	typed.get(
		"/me/settings/profile",
		{
			schema: { response: { 200: settingsProfileResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req).getProfileSettings(
				getPrincipal(req).userId,
			);
		},
	);

	typed.patch(
		"/me/settings/profile",
		{
			schema: {
				body: settingsProfilePatchBodySchema,
				response: { 200: settingsProfileResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req).updateProfileSettings(
				getPrincipal(req).userId,
				req.body,
			);
		},
	);

	typed.get(
		"/me/settings/account",
		{
			schema: { response: { 200: settingsAccountResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req).getAccountSettings(
				getPrincipal(req).userId,
			);
		},
	);

	typed.patch(
		"/me/settings/account",
		{
			schema: {
				body: settingsAccountPatchBodySchema,
				response: { 200: settingsAccountResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req, true).updateAccountSettings(
				getPrincipal(req).userId,
				req.body,
			);
		},
	);

	typed.get(
		"/me/settings/security",
		{
			schema: { response: { 200: settingsSecurityResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req).getSecuritySettings(
				getPrincipal(req).userId,
				req.session?.id,
			);
		},
	);

	typed.get(
		"/me/settings/notifications",
		{
			schema: { response: { 200: settingsNotificationsResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req).getNotificationSettings(
				getPrincipal(req).userId,
			);
		},
	);

	typed.patch(
		"/me/settings/notifications",
		{
			schema: {
				body: settingsNotificationsPatchBodySchema,
				response: { 200: settingsNotificationsResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req).updateNotificationSettings(
				getPrincipal(req).userId,
				req.body,
			);
		},
	);

	typed.post(
		"/me/settings/security/password",
		{
			schema: {
				body: changePasswordBodySchema,
				response: { 200: changePasswordResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			return createUsersService(req).changePassword(
				getPrincipal(req).userId,
				req.body,
				req.session?.id,
			);
		},
	);

	// Keep the static action before the dynamic session route.
	typed.post(
		"/me/settings/security/sessions/revoke-all",
		{
			schema: { response: { 200: revokeAllSessionsResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const result = await createUsersService(req).revokeAllSessions(
				getPrincipal(req).userId,
			);
			clearAuthCookies(req, reply);
			return result;
		},
	);

	typed.post(
		"/me/settings/security/sessions/:sessionId/revoke",
		{
			schema: {
				params: revokeSessionParamsSchema,
				response: { 200: revokeSessionResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			if (req.session?.id === req.params.sessionId) {
				throw new BadRequestError(
					"The current session must be revoked through log out everywhere",
					"current_session_revoke_not_allowed",
				);
			}
			return createUsersService(req).revokeSession(
				getPrincipal(req).userId,
				req.params.sessionId,
			);
		},
	);

	typed.post(
		"/me/settings/account/deactivate",
		{
			schema: { response: { 200: settingsDeactivationResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const result = await createUsersService(req).deactivateAccount(
				getPrincipal(req).userId,
			);
			clearAuthCookies(req, reply);
			return result;
		},
	);

	typed.delete(
		"/me/settings/account",
		{
			schema: { response: { 200: settingsDeletionResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const result = await createUsersService(req).deleteAccount(
				getPrincipal(req).userId,
			);
			clearAuthCookies(req, reply);
			return result;
		},
	);

	typed.get(
		"/me/settings/export",
		{
			schema: { response: { 200: settingsExportResponseSchema } },
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			const csv = await createUsersService(req).exportSettings(
				getPrincipal(req).userId,
			);
			return reply.type("text/csv; charset=utf-8").send(csv);
		},
	);

	typed.get(
		"/me",
		{
			schema: {
				response: { 200: userMeResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = getPrincipal(req);
			const svc = createUsersService(req);
			return svc.getMe(principal.userId);
		},
	);

	typed.get(
		"/me/posts",
		{
			schema: {
				querystring: dashboardQuerySchema,
				response: { 200: dashboardPostsResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = getPrincipal(req);
			const svc = createUsersService(req);
			return svc.getMyPosts(principal.userId, req.query);
		},
	);

	typed.get(
		"/me/replies",
		{
			schema: {
				querystring: dashboardQuerySchema,
				response: { 200: dashboardRepliesResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = getPrincipal(req);
			const svc = createUsersService(req);
			return svc.getMyReplies(principal.userId, req.query);
		},
	);

	typed.get(
		"/me/bookmarks/keys",
		{
			schema: {
				querystring: bookmarkKeysQuerySchema,
				response: { 200: bookmarkKeysResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			reply.header("Cache-Control", "private, no-store");
			return createUsersService(req).getMyBookmarkKeys(
				getPrincipal(req).userId,
				req.query,
			);
		},
	);

	typed.post(
		"/me/bookmarks",
		{
			schema: {
				body: bookmarkTargetSchema,
				response: { 200: bookmarkSavedResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			reply.header("Cache-Control", "private, no-store");
			return createUsersService(req).saveMyBookmark(
				getPrincipal(req).userId,
				req.body,
			);
		},
	);

	typed.delete(
		"/me/bookmarks",
		{
			schema: {
				body: z.object({}).strict().nullable().optional(),
				querystring: bookmarkTargetSchema,
				response: { 200: bookmarkRemovedResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req, reply) => {
			reply.header("Cache-Control", "private, no-store");
			return createUsersService(req).removeMyBookmark(
				getPrincipal(req).userId,
				req.query,
			);
		},
	);

	typed.get(
		"/me/bookmarks",
		{
			schema: {
				querystring: dashboardBookmarksQuerySchema,
				response: { 200: dashboardBookmarksResponseSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = getPrincipal(req);
			const svc = createUsersService(req);
			return svc.getMyBookmarks(principal.userId, req.query);
		},
	);

	typed.patch(
		"/me",
		{
			schema: {
				body: updateProfileBodySchema,
				response: { 200: profileSchema },
			},
			preHandler: [app.requireAuth],
		},
		async (req) => {
			const principal = getPrincipal(req);
			const svc = createUsersService(req);
			return svc.updateMe(principal.userId, req.body);
		},
	);
};
