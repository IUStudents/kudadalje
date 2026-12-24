import type { FastifyPluginAsync } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import { CATALOG_SEARCH } from "../../config/constants.js";
import {
	catalogSearchQuerySchema,
	catalogSearchResponseSchema,
	programDetailParamsSchema,
	programDetailQuerySchema,
	programDetailSchema,
	programListQuerySchema,
	programSummarySchema,
	universityBySlugParamsSchema,
	universityDetailSchema,
	universityListQuerySchema,
	universitySummarySchema,
} from "../../contracts/catalog.js";
import { TooManyRequestsError } from "../../lib/errors.js";
import { CatalogRepository } from "./catalog.repository.js";
import { CatalogService } from "./catalog.service.js";

const paginated = <T extends z.ZodTypeAny>(item: T) =>
	z.object({
		items: z.array(item),
		page: z.number().int(),
		pageSize: z.number().int(),
		total: z.number().int(),
	});

export const catalogRoutes: FastifyPluginAsync = async (app) => {
	const typed = app.withTypeProvider<ZodTypeProvider>();

	typed.get(
		"/search",
		{
			config: {
				rateLimit: {
					max: CATALOG_SEARCH.RATE_LIMIT_MAX,
					timeWindow: "1 minute",
					errorResponseBuilder: () => new TooManyRequestsError(),
				},
			},
			schema: {
				querystring: catalogSearchQuerySchema,
				response: { 200: catalogSearchResponseSchema },
			},
		},
		async (req) => {
			const svc = new CatalogService(new CatalogRepository(req.server.prisma));
			return svc.searchCatalog(req.query, req.cookies.kd_locale);
		},
	);

	typed.get(
		"/universities",
		{
			schema: {
				querystring: universityListQuerySchema,
				response: { 200: paginated(universitySummarySchema) },
			},
		},
		async (req) => {
			const svc = new CatalogService(new CatalogRepository(req.server.prisma));
			return svc.listUniversities(req.query);
		},
	);

	typed.get(
		"/universities/:slug",
		{
			schema: {
				params: universityBySlugParamsSchema,
				response: { 200: universityDetailSchema },
			},
		},
		async (req) => {
			const svc = new CatalogService(new CatalogRepository(req.server.prisma));
			return svc.getUniversityBySlug(req.params.slug);
		},
	);

	typed.get(
		"/programs",
		{
			schema: {
				querystring: programListQuerySchema,
				response: { 200: paginated(programSummarySchema) },
			},
		},
		async (req) => {
			const svc = new CatalogService(new CatalogRepository(req.server.prisma));
			return svc.listPrograms(req.query);
		},
	);

	typed.get(
		"/programs/:uni/:faculty/:program",
		{
			schema: {
				params: programDetailParamsSchema,
				querystring: programDetailQuerySchema,
				response: { 200: programDetailSchema },
			},
		},
		async (req) => {
			const svc = new CatalogService(new CatalogRepository(req.server.prisma));
			return svc.getProgram(req.params, req.query.locale);
		},
	);
};
