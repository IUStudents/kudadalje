import type { CompareItem } from "../../contracts/catalog.js";
import type { PrismaClient } from "../../generated/prisma/client.js";
import { Prisma } from "../../generated/prisma/client.js";

/** The only place that touches Prisma for the compare module. */
export class CompareRepository {
	constructor(private prisma: PrismaClient) {}

	async findPrograms(ids: string[]): Promise<CompareItem[]> {
		const rows = await this.prisma.$queryRaw<
			Array<{
				id: string;
				slug: string;
				name: string;
				level: string;
				ects: number | null;
				teaching_language: string;
				status: string;
				faculty_id: string;
				faculty_name: string;
				university_slug: string;
				duration_semesters: number | null;
				has_entrance_exam: boolean | null;
				content: string | null;
			}>
		>`
      SELECT p.id, p.slug, pt.name, p.level, p.ects, p.teaching_language, p.status,
             fa.id AS faculty_id, ft.name AS faculty_name, u.slug AS university_slug,
             p.duration_semesters, p.has_entrance_exam, pt.content
      FROM programs p
      JOIN faculties fa ON fa.id = p.faculty_id
      JOIN universities u ON u.id = fa.university_id
      JOIN faculty_translations ft ON ft.faculty_id = fa.id AND ft.locale = 'bs'
      JOIN program_translations pt ON pt.program_id = p.id AND pt.locale = 'bs'
      WHERE p.id IN (${Prisma.join(ids)}) AND p.deleted = false
    `;

		return rows.map((r) => ({
			id: r.id,
			slug: r.slug,
			name: r.name,
			level: r.level as CompareItem["level"],
			ects: r.ects,
			teachingLanguage: r.teaching_language as CompareItem["teachingLanguage"],
			status: r.status as CompareItem["status"],
			facultyId: r.faculty_id,
			facultyName: r.faculty_name,
			universitySlug: r.university_slug,
			durationSemesters: r.duration_semesters,
			hasEntranceExam: r.has_entrance_exam,
			description: r.content,
		}));
	}
}
