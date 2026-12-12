import { z } from "zod";
import { compareItemSchema } from "./catalog.js";

export const compareResponseSchema = z.object({
	items: z.array(compareItemSchema),
});

export type CompareResponse = z.infer<typeof compareResponseSchema>;
