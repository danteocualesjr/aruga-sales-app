import { Router } from "express";
import { db } from "@workspace/db";
import { unitsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  UpdateUnitParams,
  UpdateUnitBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/units", async (_req, res) => {
  const units = await db.select().from(unitsTable).orderBy(unitsTable.id);
  res.json(units);
});

router.patch("/units/:id", async (req, res) => {
  const params = UpdateUnitParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateUnitBody.safeParse(req.body);

  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const [updated] = await db
    .update(unitsTable)
    .set({
      status: body.data.status,
      updatedAt: new Date(),
    })
    .where(eq(unitsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Unit not found" });
    return;
  }

  res.json(updated);
});

export default router;
