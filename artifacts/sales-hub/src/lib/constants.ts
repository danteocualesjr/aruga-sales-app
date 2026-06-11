export const BUDGET_LABELS: Record<string, string> = {
  under_10m: "Under ₱10M",
  "10m_20m": "₱10M–₱20M",
  "20m_40m": "₱20M–₱40M",
  "40m_plus": "₱40M+",
};

export const TIMEFRAME_LABELS: Record<string, string> = {
  within_3_months: "Within 3 months",
  "3_to_6_months": "3–6 months",
  "6_to_12_months": "6–12 months",
  over_1_year: "Over 1 year",
  just_looking: "Just Looking",
};

export const UNIT_TYPE_LABELS: Record<string, string> = {
  studio: "Studio",
  "1br": "1-Bedroom",
  "2br": "2-Bedroom",
  "3br": "3-Bedroom",
  villa: "Villa",
};

export const SCORE_LABELS: Record<string, string> = {
  hot: "Hot",
  warm: "Warm",
  cold: "Cold",
};

export const STATUS_LABELS: Record<string, string> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};

export const STAGE_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  site_visit: "Site Visit",
  offer: "Offer Made",
  won: "Won",
  lost: "Lost",
};

export const STAGE_ORDER = ["new", "contacted", "site_visit", "offer", "won", "lost"] as const;
export type StageKey = (typeof STAGE_ORDER)[number];
