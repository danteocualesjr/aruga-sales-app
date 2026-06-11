import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable, unitsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/analytics/summary", async (_req, res) => {
  const [scoreRows, stageRows, statusRows] = await Promise.all([
    db
      .select({
        score: leadsTable.score,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(leadsTable)
      .groupBy(leadsTable.score),

    db
      .select({
        stage: leadsTable.stage,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(leadsTable)
      .groupBy(leadsTable.stage),

    db
      .select({
        status: unitsTable.status,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(unitsTable)
      .groupBy(unitsTable.status),
  ]);

  res.json({
    leadsByScore: scoreRows.map((r) => ({ score: r.score, count: r.count })),
    leadsByStage: stageRows.map((r) => ({ stage: r.stage, count: r.count })),
    unitsByStatus: statusRows.map((r) => ({ status: r.status, count: r.count })),
  });
});

export default router;
