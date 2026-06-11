# Aruga Sales Hub

A luxury property sales CRM prototype for Aruga Resort and Residences by Rockwell Land (Mactan, Cebu, Philippines). Serves two audiences: prospects filling in a public lead form, and brokers managing leads and unit inventory from an internal dashboard.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port assigned by PORT env)
- `pnpm --filter @workspace/sales-hub run dev` — run the frontend (port assigned by PORT env)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY` — OpenAI via Replit AI Integrations (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + shadcn/ui (at `/`)
- API: Express 5 (at `/api`)
- DB: PostgreSQL + Drizzle ORM
- AI: OpenAI (gpt-5-mini) via Replit AI Integrations — no user API key needed
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle for server)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/leads.ts` — leads table + enums
- `lib/db/src/schema/units.ts` — units table
- `artifacts/api-server/src/routes/leads.ts` — leads CRUD + AI scoring
- `artifacts/api-server/src/routes/units.ts` — units CRUD
- `artifacts/sales-hub/src/pages/` — frontend pages
- `lib/integrations-openai-ai-server/` — OpenAI SDK wrapper (auto-provisioned)

## Architecture decisions

- AI scoring uses `gpt-5-mini` via Replit AI Integrations — scores leads Hot/Warm/Cold based on budget, timeframe, and unit type. Runs synchronously on lead creation.
- Lead form is public-facing (shareable URL for prospects); broker dashboard is at `/dashboard`.
- Units table is seeded with 23 representative Aruga units (Studio → Villa, Tower A/B/C + Beach Villas).
- No authentication for prototype — broker dashboard is unprotected by design.

## Product

- `/` — Public lead intake form (prospects)
- `/dashboard` — Broker leads table, sortable by score/date/unit/budget
- `/leads/:id` — Lead detail with AI summary + editable broker notes
- `/dashboard/units` — Unit availability board (Available/Reserved/Sold per unit)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `lib/api-spec/openapi.yaml`
- OpenAI AI Integration env vars (`AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`) must be provisioned before the API server starts
- Unit status enum values in DB: `available`, `reserved`, `sold` — must match `unit_status` pgEnum exactly
- Lead score defaults to `cold`; AI scoring overwrites this on creation

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `ai-integrations-openai` skill for OpenAI integration details
