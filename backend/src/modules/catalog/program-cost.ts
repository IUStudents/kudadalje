import { Prisma } from "../../generated/prisma/client.js";

/**
 * Lateral join that adds `cost.tuition_bam` and `cost.has_budget_places` for
 * program `p`. It reads the latest academic year and full-time study only, so
 * a cheaper part-time price never looks like the regular tuition. Offerings
 * without places are ignored; an unknown quota still counts as offered.
 */
export const programCostJoin = Prisma.sql`
  CROSS JOIN LATERAL (
    SELECT min(po.annual_tuition_domestic_bam)
             FILTER (WHERE po.funding_type = 'self_funded')::float8 AS tuition_bam,
           coalesce(bool_or(po.funding_type = 'budget' AND po.quota > 0), false)
             AS has_budget_places
    FROM program_offerings po
    WHERE po.program_id = p.id
      AND po.study_mode = 'full_time'
      AND po.quota IS DISTINCT FROM 0
      AND po.academic_year_start = (
        SELECT max(latest.academic_year_start)
        FROM program_offerings latest
        WHERE latest.program_id = p.id
      )
  ) cost
`;
