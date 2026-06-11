import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable, unitsTable, activitiesTable } from "@workspace/db";
import { eq, desc, asc } from "drizzle-orm";
import { z } from "zod";
import {
  ListLeadsQueryParams,
  CreateLeadBody,
  GetLeadParams,
  UpdateLeadParams,
  UpdateLeadBody,
  AssignUnitParams,
  AssignUnitBody,
  UnassignUnitParams,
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

  const updateData: Partial<typeof leadsTable.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (body.data.name !== undefined) updateData.name = body.data.name;
  if (body.data.email !== undefined) updateData.email = body.data.email;
  if (body.data.phone !== undefined) updateData.phone = body.data.phone;
  if (body.data.nationality !== undefined) updateData.nationality = body.data.nationality;
  if (body.data.budgetRange !== undefined) updateData.budgetRange = body.data.budgetRange;
  if (body.data.unitType !== undefined) updateData.unitType = body.data.unitType;
  if (body.data.timeframe !== undefined) updateData.timeframe = body.data.timeframe;
  if ("brokerNotes" in body.data) updateData.brokerNotes = body.data.brokerNotes ?? null;
  const stageChanging = body.data.stage !== undefined;
  if (stageChanging) updateData.stage = body.data.stage;

  const [existing] = await db.select().from(leadsTable).where(eq(leadsTable.id, params.data.id)).limit(1);
  if (!existing) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  const [updated] = await db
    .update(leadsTable)
    .set(updateData)
    .where(eq(leadsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  if (stageChanging && body.data.stage && existing.stage !== body.data.stage) {
    const stageLabel: Record<string, string> = {
      new: "New", contacted: "Contacted", site_visit: "Site Visit",
      offer: "Offer Made", won: "Won", lost: "Lost",
    };
    await db.insert(activitiesTable).values({
      leadId: params.data.id,
      type: "stage_change",
      content: `Stage moved from ${stageLabel[existing.stage ?? "new"] ?? existing.stage} → ${stageLabel[body.data.stage] ?? body.data.stage}`,
    });
  }

  res.json(updated);
});

router.delete("/leads/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [lead] = await db
    .select()
    .from(leadsTable)
    .where(eq(leadsTable.id, id))
    .limit(1);

  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  await db.transaction(async (tx) => {
    if (lead.unitId) {
      await tx
        .update(unitsTable)
        .set({ status: "available", updatedAt: new Date() })
        .where(eq(unitsTable.id, lead.unitId));
    }
    await tx.delete(leadsTable).where(eq(leadsTable.id, id));
  });

  res.status(204).send();
});

router.post("/leads/:id/assign-unit", async (req, res) => {
  const params = AssignUnitParams.safeParse({ id: Number(req.params.id) });
  const body = AssignUnitBody.safeParse(req.body);

  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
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

  const [unit] = await db
    .select()
    .from(unitsTable)
    .where(eq(unitsTable.id, body.data.unitId))
    .limit(1);

  if (!unit) {
    res.status(404).json({ error: "Unit not found" });
    return;
  }

  if (unit.status !== "available") {
    res.status(409).json({ error: "Unit is not available" });
    return;
  }

  const [updatedLead] = await db.transaction(async (tx) => {
    await tx
      .update(unitsTable)
      .set({ status: "reserved", updatedAt: new Date() })
      .where(eq(unitsTable.id, body.data.unitId));

    if (lead.unitId && lead.unitId !== body.data.unitId) {
      await tx
        .update(unitsTable)
        .set({ status: "available", updatedAt: new Date() })
        .where(eq(unitsTable.id, lead.unitId));
    }

    return tx
      .update(leadsTable)
      .set({ unitId: body.data.unitId, updatedAt: new Date() })
      .where(eq(leadsTable.id, params.data.id))
      .returning();
  });

  res.json(updatedLead);
});

router.post("/leads/:id/draft-email", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [lead] = await db
    .select()
    .from(leadsTable)
    .where(eq(leadsTable.id, id))
    .limit(1);

  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  const firstName = lead.name.split(" ")[0];

  const prompt = `You are a luxury real estate sales expert writing on behalf of the Aruga Resort & Residences team by Rockwell Land in Mactan, Cebu, Philippines.

Write a warm, professional, personalized follow-up email to this prospect. The tone should be exclusive, refined, and genuinely helpful — like a trusted advisor, not a pushy salesperson.

Prospect details:
- Name: ${lead.name} (address as "${firstName}")
- Nationality: ${lead.nationality}
- Unit interest: ${unitLabels[lead.unitType] ?? lead.unitType}
- Budget: ${budgetLabels[lead.budgetRange] ?? lead.budgetRange}
- Timeline: ${timeframeLabels[lead.timeframe] ?? lead.timeframe}
- Pipeline stage: ${lead.stage ?? "new"}
- AI summary: ${lead.aiSummary ?? "N/A"}
${lead.brokerNotes ? `- Broker notes: ${lead.brokerNotes}` : ""}

Email guidelines:
- Subject line first, then a blank line, then the body
- Open by addressing them by first name warmly
- Reference their specific unit interest and Aruga by name
- Mention one or two compelling highlights of Aruga (beachfront location, Rockwell quality, resort-style amenities)
- Propose a clear next step appropriate to their stage (e.g., site visit, presentation, offer discussion)
- Close warmly and professionally
- Sign off as "The Aruga Sales Team"
- Keep it to 150–200 words, no fluff

Return ONLY the email text (subject line + body). No commentary.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 512,
      messages: [{ role: "user", content: prompt }],
    });

    const draft = response.choices[0]?.message?.content ?? "Unable to generate email draft.";
    res.json({ draft });
  } catch (err) {
    console.error("Draft email AI error:", err);
    res.status(500).json({ error: "AI service unavailable" });
  }
});

const CreateActivityBody = z.object({
  type: z.enum(["call", "email", "site_visit", "note", "stage_change"]),
  content: z.string().min(1),
});

router.get("/leads/:id/activities", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id)).limit(1);
  if (!lead) { res.status(404).json({ error: "Lead not found" }); return; }

  const activities = await db
    .select()
    .from(activitiesTable)
    .where(eq(activitiesTable.leadId, id))
    .orderBy(desc(activitiesTable.createdAt));

  res.json(activities);
});

router.post("/leads/:id/activities", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const body = CreateActivityBody.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: "Invalid request" }); return; }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id)).limit(1);
  if (!lead) { res.status(404).json({ error: "Lead not found" }); return; }

  const [activity] = await db
    .insert(activitiesTable)
    .values({ leadId: id, type: body.data.type, content: body.data.content })
    .returning();

  res.status(201).json(activity);
});

const proposalBudgetLabels: Record<string, string> = {
  under_10m: "under ₱10M", "10m_20m": "₱10M–₱20M",
  "20m_40m": "₱20M–₱40M", "40m_plus": "over ₱40M",
};
const proposalUnitLabels: Record<string, string> = {
  studio: "Studio", "1br": "1-Bedroom", "2br": "2-Bedroom",
  "3br": "3-Bedroom", villa: "Villa",
};
const proposalTimeframeLabels: Record<string, string> = {
  within_3_months: "within 3 months", "3_to_6_months": "3–6 months",
  "6_to_12_months": "6–12 months", over_1_year: "over a year",
  just_looking: "just exploring",
};

router.post("/leads/:id/proposal", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid ID" }); return; }

  const [lead] = await db.select().from(leadsTable).where(eq(leadsTable.id, id)).limit(1);
  if (!lead) { res.status(404).json({ error: "Lead not found" }); return; }

  const firstName = lead.name.split(" ")[0];
  const prompt = `You are a luxury real estate consultant for Aruga Resort & Residences by Rockwell Land in Mactan, Cebu, Philippines.

Generate a personalized, elegantly written property proposal for the following prospect. It should feel like a bespoke concierge recommendation — warm, exclusive, and utterly compelling.

Prospect:
- Name: ${lead.name} (address as "${firstName}")
- Nationality: ${lead.nationality}
- Unit interest: ${proposalUnitLabels[lead.unitType] ?? lead.unitType}
- Budget: ${proposalBudgetLabels[lead.budgetRange] ?? lead.budgetRange}
- Purchase timeline: ${proposalTimeframeLabels[lead.timeframe] ?? lead.timeframe}
- Pipeline stage: ${lead.stage ?? "new"}
- AI summary: ${lead.aiSummary ?? "N/A"}
${lead.brokerNotes ? `- Broker notes: ${lead.brokerNotes}` : ""}

Proposal structure (use these exact section headers):
1. **A Personal Introduction** — 2–3 sentences welcoming them by first name and acknowledging what they're looking for
2. **Why Aruga** — 3–4 sentences on why Aruga by Rockwell is the right choice (beachfront Mactan, Rockwell craftsmanship, resort living, investment value)
3. **Our Recommendation for You** — tailored unit recommendation based on their profile; mention 1–2 specific unit types and why they fit
4. **Investment Perspective** — brief note on the value of owning in Mactan, appreciation potential, and lifestyle yield
5. **Your Next Step** — a clear, specific call-to-action appropriate to their stage

Tone: refined, personal, never pushy. Use "we" and "our" to reflect the Aruga team.
Length: 300–400 words. Use the section headers exactly as shown above.

Return ONLY the proposal text. No preamble or meta-commentary.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 800,
      messages: [{ role: "user", content: prompt }],
    });
    const proposal = response.choices[0]?.message?.content ?? "Unable to generate proposal.";
    res.json({ proposal });
  } catch (err) {
    console.error("Proposal AI error:", err);
    res.status(500).json({ error: "AI service unavailable" });
  }
});

router.delete("/leads/:id/assign-unit", async (req, res) => {
  const params = UnassignUnitParams.safeParse({ id: Number(req.params.id) });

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

  const [updatedLead] = await db.transaction(async (tx) => {
    if (lead.unitId) {
      await tx
        .update(unitsTable)
        .set({ status: "available", updatedAt: new Date() })
        .where(eq(unitsTable.id, lead.unitId));
    }

    return tx
      .update(leadsTable)
      .set({ unitId: null, updatedAt: new Date() })
      .where(eq(leadsTable.id, params.data.id))
      .returning();
  });

  res.json(updatedLead);
});

export default router;
