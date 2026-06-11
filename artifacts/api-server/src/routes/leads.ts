import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable } from "@workspace/db";
import { eq, desc, asc } from "drizzle-orm";
import {
  ListLeadsQueryParams,
  CreateLeadBody,
  GetLeadParams,
  UpdateLeadParams,
  UpdateLeadBody,
} from "@workspace/api-zod";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const budgetLabels: Record<string, string> = {
  under_10m: "under ₱10M",
  "10m_20m": "₱10M–₱20M",
  "20m_40m": "₱20M–₱40M",
  "40m_plus": "over ₱40M",
};

const timeframeLabels: Record<string, string> = {
  within_3_months: "within 3 months",
  "3_to_6_months": "3–6 months",
  "6_to_12_months": "6–12 months",
  over_1_year: "over a year",
  just_looking: "just looking",
};

const unitLabels: Record<string, string> = {
  studio: "Studio",
  "1br": "1-Bedroom",
  "2br": "2-Bedroom",
  "3br": "3-Bedroom",
  villa: "Villa",
};

async function scoreLeadWithAI(leadData: {
  name: string;
  nationality: string;
  budgetRange: string;
  unitType: string;
  timeframe: string;
}): Promise<{ score: "hot" | "warm" | "cold"; aiSummary: string }> {
  const prompt = `You are a senior sales broker at Aruga Resort and Residences by Rockwell Land in Mactan, Cebu, Philippines — a luxury beachfront residential development.

Analyze this prospect and return a JSON object with:
1. "score": one of "hot", "warm", or "cold" based on their likelihood to convert
2. "aiSummary": a concise 2-3 sentence professional summary of this prospect from a luxury property sales perspective

Scoring criteria:
- Hot: high budget (₱20M+), short timeframe (within 6 months), premium unit interest (3BR/Villa)
- Warm: medium budget, medium timeframe, or strong interest in a specific unit type
- Cold: low budget, long timeframe (over 1 year), or just looking

Prospect details:
- Name: ${leadData.name}
- Nationality: ${leadData.nationality}
- Budget Range: ${budgetLabels[leadData.budgetRange] ?? leadData.budgetRange}
- Unit Type Interest: ${unitLabels[leadData.unitType] ?? leadData.unitType}
- Purchase Timeframe: ${timeframeLabels[leadData.timeframe] ?? leadData.timeframe}

Respond ONLY with valid JSON. No markdown, no explanation.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.choices[0]?.message?.content ?? "";
    const parsed = JSON.parse(content);

    const score = ["hot", "warm", "cold"].includes(parsed.score)
      ? (parsed.score as "hot" | "warm" | "cold")
      : "cold";

    return {
      score,
      aiSummary: parsed.aiSummary ?? "Unable to generate summary.",
    };
  } catch {
    return {
      score: "cold",
      aiSummary: "AI scoring unavailable at this time.",
    };
  }
}

router.get("/leads", async (req, res) => {
  const query = ListLeadsQueryParams.safeParse(req.query);
  const sortBy = query.success ? query.data.sortBy : undefined;
  const sortOrder = query.success ? query.data.sortOrder : undefined;

  let orderCol;
  if (sortBy === "score") {
    orderCol = leadsTable.score;
  } else if (sortBy === "budget_range") {
    orderCol = leadsTable.budgetRange;
  } else if (sortBy === "unit_type") {
    orderCol = leadsTable.unitType;
  } else {
    orderCol = leadsTable.createdAt;
  }

  const leads = await db
    .select()
    .from(leadsTable)
    .orderBy(sortOrder === "asc" ? asc(orderCol) : desc(orderCol));

  res.json(leads);
});

router.post("/leads", async (req, res) => {
  const body = CreateLeadBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { score, aiSummary } = await scoreLeadWithAI(body.data);

  const [lead] = await db
    .insert(leadsTable)
    .values({
      ...body.data,
      score,
      aiSummary,
    })
    .returning();

  res.status(201).json(lead);
});

router.get("/leads/:id", async (req, res) => {
  const params = GetLeadParams.safeParse({ id: Number(req.params.id) });
  if (!params.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [lead] = await db
    .select()
    .from(leadsTable)
    .where(eq(leadsTable.id, params.data.id))
    .limit(1);

  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json(lead);
});

router.patch("/leads/:id", async (req, res) => {
  const params = UpdateLeadParams.safeParse({ id: Number(req.params.id) });
  const body = UpdateLeadBody.safeParse(req.body);

  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const [updated] = await db
    .update(leadsTable)
    .set({
      brokerNotes: body.data.brokerNotes ?? null,
      updatedAt: new Date(),
    })
    .where(eq(leadsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json(updated);
});

export default router;
