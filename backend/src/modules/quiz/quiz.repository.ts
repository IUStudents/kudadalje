import type {
	QuizRecommendationsBody,
	RecommendedProgram,
} from "../../contracts/quiz.js";
import { Prisma, type PrismaClient } from "../../generated/prisma/client.js";
import { programCostJoin } from "../catalog/program-cost.js";

export type CandidateProgram = Omit<RecommendedProgram, "misses"> & {
	id: string;
	sector: "public" | "private";
};

export interface OccupationCandidate {
	slug: string;
	onetCode: string | null;
	name: string;
	/** Cosine similarity with the submitted scores, 0–1. */
	similarity: number;
	r: number;
	i: number;
	a: number;
	s: number;
	e: number;
	c: number;
	programs: CandidateProgram[];
}

/** The only place that touches Prisma for the quiz module. */
export class QuizRepository {
	constructor(private prisma: PrismaClient) {}

	/**
	 * Occupations closest to the scores, each with every program that leads to
	 * it. Cosine similarity compares the shape of the two profiles, so a person
	 * who rates everything low still matches on what they like most.
	 */
	async findOccupationCandidates(
		{ r, i, a, s, e, c }: QuizRecommendationsBody["scores"],
		locale: QuizRecommendationsBody["locale"],
		limit: number,
	): Promise<OccupationCandidate[]> {
		const norm = Math.hypot(r, i, a, s, e, c);
		return this.prisma.$queryRaw<OccupationCandidate[]>(Prisma.sql`
      SELECT o.slug, o.onet_code AS "onetCode", ot.name,
             o.r, o.i, o.a, o.s, o.e, o.c,
             (o.r * ${r}::int + o.i * ${i}::int + o.a * ${a}::int
              + o.s * ${s}::int + o.e * ${e}::int + o.c * ${c}::int)
             / (${norm}::float8 * sqrt(o.r * o.r::int + o.i * o.i::int + o.a * o.a::int
                                       + o.s * o.s::int + o.e * o.e::int + o.c * o.c::int))
             AS similarity,
             linked.programs
      FROM occupations o
      JOIN occupation_translations ot
        ON ot.occupation_id = o.id AND ot.locale = ${locale}
      CROSS JOIN LATERAL (
        SELECT jsonb_agg(
                 jsonb_build_object(
                   'id', p.id,
                   'slug', p.slug,
                   'name', pt.name,
                   'facultySlug', f.slug,
                   'facultyName', ft.name,
                   'universitySlug', u.slug,
                   'universityCode', u.code,
                   'universityName', ut.name,
                   'sector', u.sector,
                   'teachingLanguage', p.teaching_language,
                   'tuitionBam', cost.tuition_bam,
                   'hasBudgetPlaces', cost.has_budget_places
                 )
                 ORDER BY pt.name, u.slug, f.slug, p.slug
               ) AS programs
        FROM program_occupations link
        JOIN programs p ON p.id = link.program_id
        JOIN faculties f ON f.id = p.faculty_id
        JOIN universities u ON u.id = f.university_id
        JOIN program_translations pt ON pt.program_id = p.id AND pt.locale = ${locale}
        JOIN faculty_translations ft ON ft.faculty_id = f.id AND ft.locale = ${locale}
        JOIN university_translations ut ON ut.university_id = u.id AND ut.locale = ${locale}
        ${programCostJoin}
        WHERE link.occupation_id = o.id
          AND NOT p.deleted AND p.status <> 'archived'
          AND NOT f.deleted AND f.status <> 'archived'
          AND NOT u.deleted AND u.status <> 'archived'
      ) linked
      WHERE linked.programs IS NOT NULL
        AND greatest(o.r, o.i, o.a, o.s, o.e, o.c) > 0
      ORDER BY similarity DESC, o.slug
      LIMIT ${limit}
    `);
	}
}
