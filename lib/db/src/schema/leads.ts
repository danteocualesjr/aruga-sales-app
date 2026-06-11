import { pgTable, serial, text, timestamp, pgEnum, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { unitsTable } from "./units";

export const leadScoreEnum = pgEnum("lead_score", ["hot", "warm", "cold"]);
export const unitTypeEnum = pgEnum("unit_type", ["studio", "1br", "2br", "3br", "villa"]);
export const budgetRangeEnum = pgEnum("budget_range", ["under_10m", "10m_20m", "20m_40m", "40m_plus"]);
export const timeframeEnum = pgEnum("timeframe", [
  "within_3_months",
  "3_to_6_months",
  "6_to_12_months",
  "over_1_year",
  "just_looking",
]);
export const leadStageEnum = pgEnum("lead_stage", [
  "new",
  "contacted",
  "site_visit",
  "offer",
  "won",
  "lost",
]);

export const leadsTable = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  nationality: text("nationality").notNull(),
  budgetRange: budgetRangeEnum("budget_range").notNull(),
  unitType: unitTypeEnum("unit_type").notNull(),
  timeframe: timeframeEnum("timeframe").notNull(),
  score: leadScoreEnum("score").notNull().default("cold"),
  stage: leadStageEnum("stage").notNull().default("new"),
  unitId: integer("unit_id").references(() => unitsTable.id, { onDelete: "set null" }),
  aiSummary: text("ai_summary"),
  brokerNotes: text("broker_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertLeadSchema = createInsertSchema(leadsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leadsTable.$inferSelect;
