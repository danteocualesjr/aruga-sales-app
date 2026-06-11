import { Router } from "express";
import { db } from "@workspace/db";
import { leadsTable, unitsTable, conversations, messages } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const BUDGET_LABELS: Record<string, string> = {
  under_10m: "under ₱10M",
  "10m_20m": "₱10M–₱20M",
  "20m_40m": "₱20M–₱40M",
  "40m_plus": "over ₱40M",
};

const TIMEFRAME_LABELS: Record<string, string> = {
  within_3_months: "within 3 months",
  "3_to_6_months": "3–6 months",
  "6_to_12_months": "6–12 months",
  over_1_year: "over a year",
  just_looking: "just looking",
};

const UNIT_LABELS: Record<string, string> = {
  studio: "Studio",
  "1br": "1-Bedroom",
  "2br": "2-Bedroom",
  "3br": "3-Bedroom",
  villa: "Villa",
};

const STAGE_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  site_visit: "Site Visit",
  offer: "Offer Made",
  won: "Won",
  lost: "Lost",
};

router.post("/chat", async (req, res) => {
  const { message, sessionId } = req.body as {
    message: string;
    sessionId: string;
  };

  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "message is required" });
    return;
  }
  if (!sessionId || typeof sessionId !== "string") {
    res.status(400).json({ error: "sessionId is required" });
    return;
  }

  const [leads, units] = await Promise.all([
    db.select().from(leadsTable),
    db.select().from(unitsTable),
  ]);

  const leadsSummary = leads
    .map(
      (l) =>
        `- ${l.name} (${l.nationality}): ${UNIT_LABELS[l.unitType] ?? l.unitType}, ${BUDGET_LABELS[l.budgetRange] ?? l.budgetRange}, ${TIMEFRAME_LABELS[l.timeframe] ?? l.timeframe}, score=${l.score.toUpperCase()}, stage=${STAGE_LABELS[l.stage ?? "new"] ?? l.stage}${l.unitId ? `, linked unit ID=${l.unitId}` : ""}${l.aiSummary ? `\n  Summary: ${l.aiSummary}` : ""}`
    )
    .join("\n");

  const unitsSummary = units
    .map(
      (u) =>
        `- ${u.name} (${UNIT_LABELS[u.unitType] ?? u.unitType}${u.building ? `, ${u.building}` : ""}${u.floor != null ? `, Floor ${u.floor}` : ""}): ${u.status}`
    )
    .join("\n");

  const systemPrompt = `You are an expert AI sales assistant for Aruga Resort & Residences by Rockwell Land — a luxury beachfront residential development in Mactan, Cebu, Philippines. You help real estate brokers manage their pipeline.

You have access to live data:

CURRENT LEADS (${leads.length} total):
${leadsSummary || "No leads yet."}

UNIT INVENTORY (${units.length} units):
${unitsSummary || "No units."}

Answer broker questions concisely and specifically. Reference leads and units by name. Recommend next actions when relevant. Use bullet points for lists. Be brief and actionable — brokers are busy professionals.`;

  let conversationId: number;

  const existingConversation = await db
    .select()
    .from(conversations)
    .where(eq(conversations.title, sessionId))
    .limit(1);

  if (existingConversation.length > 0) {
    conversationId = existingConversation[0].id;
  } else {
    const [newConversation] = await db
      .insert(conversations)
      .values({ title: sessionId })
      .returning();
    conversationId = newConversation.id;
  }

  const dbMessages = await db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));

  await db.insert(messages).values({
    conversationId,
    role: "user",
    content: message,
  });

  const aiMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
    { role: "system", content: systemPrompt },
    ...dbMessages.map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    })),
    { role: "user", content: message },
  ];

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 1024,
      messages: aiMessages,
    });

    const reply = response.choices[0]?.message?.content ?? "I couldn't generate a response. Please try again.";

    await db.insert(messages).values({
      conversationId,
      role: "assistant",
      content: reply,
    });

    res.json({ reply });
  } catch (err) {
    console.error("Chat AI error:", err);
    res.status(500).json({ error: "AI service unavailable" });
  }
});

export default router;
