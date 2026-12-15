import { PrismaPg } from "@prisma/adapter-pg";
import fp from "fastify-plugin";
import { PrismaClient } from "../generated/prisma/client.js";

declare module "fastify" {
	interface FastifyInstance {
		prisma: PrismaClient;
	}
}

export const prismaPlugin = fp(async (app) => {
	const env = app.env;
	const adapter = new PrismaPg({
		connectionString: env.DATABASE_URL,
		connectionTimeoutMillis: 5_000,
		query_timeout: 3_000,
	});
	const prisma = new PrismaClient({ adapter });

	app.decorate("prisma", prisma);

	app.addHook("onClose", async () => {
		await prisma.$disconnect();
	});
	await prisma.$connect();
});
