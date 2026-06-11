import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const unitStatusEnum = pgEnum("unit_status", ["available", "reserved", "sold"]);

export const unitsTable = pgTable("units", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  unitType: text("unit_type").notNull(),
  floor: integer("floor"),
  building: text("building"),
  status: unitStatusEnum("status").notNull().default("available"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertUnitSchema = createInsertSchema(unitsTable).omit({
  id: true,
  updatedAt: true,
});
export type InsertUnit = z.infer<typeof insertUnitSchema>;
export type Unit = typeof unitsTable.$inferSelect;
