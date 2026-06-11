import { db } from "@workspace/db";
import { unitsTable } from "@workspace/db";
import { sql } from "drizzle-orm";
import { logger } from "./logger";

const SEED_UNITS = [
  { name: "Studio 101", unitType: "studio", floor: 1, building: "Tower A", status: "available" as const },
  { name: "Studio 201", unitType: "studio", floor: 2, building: "Tower A", status: "available" as const },
  { name: "Studio 301", unitType: "studio", floor: 3, building: "Tower A", status: "reserved" as const },
  { name: "Studio 401", unitType: "studio", floor: 4, building: "Tower A", status: "sold" as const },
  { name: "1BR 102", unitType: "1br", floor: 1, building: "Tower A", status: "available" as const },
  { name: "1BR 202", unitType: "1br", floor: 2, building: "Tower A", status: "available" as const },
  { name: "1BR 302", unitType: "1br", floor: 3, building: "Tower A", status: "sold" as const },
  { name: "1BR 402", unitType: "1br", floor: 4, building: "Tower A", status: "reserved" as const },
  { name: "1BR 502", unitType: "1br", floor: 5, building: "Tower B", status: "available" as const },
  { name: "2BR 103", unitType: "2br", floor: 1, building: "Tower B", status: "available" as const },
  { name: "2BR 203", unitType: "2br", floor: 2, building: "Tower B", status: "reserved" as const },
  { name: "2BR 303", unitType: "2br", floor: 3, building: "Tower B", status: "sold" as const },
  { name: "2BR 403", unitType: "2br", floor: 4, building: "Tower B", status: "available" as const },
  { name: "2BR 503", unitType: "2br", floor: 5, building: "Tower B", status: "sold" as const },
  { name: "3BR 104", unitType: "3br", floor: 1, building: "Tower B", status: "available" as const },
  { name: "3BR 204", unitType: "3br", floor: 2, building: "Tower B", status: "reserved" as const },
  { name: "3BR 304", unitType: "3br", floor: 3, building: "Tower C", status: "available" as const },
  { name: "3BR 404", unitType: "3br", floor: 4, building: "Tower C", status: "sold" as const },
  { name: "Villa Mactan 1", unitType: "villa", floor: null, building: "Beach Villas", status: "available" as const },
  { name: "Villa Mactan 2", unitType: "villa", floor: null, building: "Beach Villas", status: "reserved" as const },
  { name: "Villa Mactan 3", unitType: "villa", floor: null, building: "Beach Villas", status: "sold" as const },
  { name: "Villa Mactan 4", unitType: "villa", floor: null, building: "Beach Villas", status: "available" as const },
  { name: "Villa Mactan 5", unitType: "villa", floor: null, building: "Hillside Villas", status: "available" as const },
];

export async function seedUnitsIfEmpty(): Promise<void> {
  try {
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(unitsTable);
    if (count > 0) {
      return;
    }
    await db.insert(unitsTable).values(SEED_UNITS);
    logger.info({ count: SEED_UNITS.length }, "Seeded units table");
  } catch (err) {
    logger.warn({ err }, "Failed to seed units — skipping");
  }
}
