import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useListLeads, getListLeadsQueryKey, useGetAnalyticsSummary } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BUDGET_LABELS, TIMEFRAME_LABELS, UNIT_TYPE_LABELS, STAGE_LABELS, STAGE_ORDER } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp, ArrowDown, ArrowUpDown, Search, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";

type SortBy = "score" | "created_at" | "budget_range" | "unit_type";
type SortOrder = "asc" | "desc";
interface SortState { sortBy: SortBy; sortOrder: SortOrder; }
interface FilterState { search: string; score: string; stage: string; unitType: string; budgetRange: string; }

const DEFAULT_FILTERS: FilterState = { search: "", score: "all", stage: "all", unitType: "all", budgetRange: "all" };
const GOLD = "hsl(38, 55%, 46%)";
const NAVY = "hsl(222, 38%, 7%)";

function SortButton({ label, field, sort, onSort }: { label: string; field: SortBy; sort: SortState; onSort: (f: SortBy) => void }) {
  const active = sort.sortBy === field;
  return (
    <button onClick={() => onSort(field)} className="flex items-center gap-1 text-left hover:opacity-100 transition-opacity">
      {label}
      {active ? sort.sortOrder === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" /> : <ArrowUpDown className="w-3 h-3 opacity-30" />}
    </button>
  );
}

const CHART_GOLD = GOLD;
const SCORE_COLORS: Record<string, string> = { hot: "#b91c1c", warm: "#b45309", cold: "#64748b" };
const STATUS_COLORS: Record<string, string> = { available: "#15803d", reserved: "#b45309", sold: "#64748b" };

function StatCard({ label, value, accent = false }: { label: string; value: string | number; accent?: boolean }) {
  return (
    <div
      className="p-6 border"
      style={
        accent
          ? { background: NAVY, borderColor: "hsl(222, 28%, 16%)" }
          : { background: "hsl(40, 25%, 99%)", borderColor: "hsl(40, 15%, 88%)" }
      }
    >
      <div
        className="text-[9px] tracking-[0.3em] uppercase mb-3 font-medium"
        style={{ color: accent ? "hsl(40, 15%, 45%)" : "hsl(220, 12%, 50%)" }}
      >
        {label}
      </div>
      <div
        className="text-4xl font-light leading-none"
        style={{ fontFamily: "var(--app-font-serif)", color: accent ? GOLD : NAVY }}
      >
        {value}
      </div>
    </div>
  );
}

function AnalyticsSection() {
  const { data: analytics, isLoading } = useGetAnalyticsSummary();

  if (isLoading) {
    return <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{[0,1,2,3].map(i => <Skeleton key={i} className="h-28" />)}</div>;
  }
  if (!analytics) return null;

  const totalLeads = analytics.leadsByScore.reduce((s, r) => s + r.count, 0);
  const hotCount = analytics.leadsByScore.find(r => r.score === "hot")?.count ?? 0;
  const warmCount = analytics.leadsByScore.find(r => r.score === "warm")?.count ?? 0;
  const availableUnits = analytics.unitsByStatus.find(r => r.status === "available")?.count ?? 0;

  const stageData = analytics.leadsByStage.map(r => ({ stage: STAGE_LABELS[r.stage] ?? r.stage, count: r.count }));
  const scoreData = analytics.leadsByScore.map(r => ({ name: r.score.charAt(0).toUpperCase() + r.score.slice(1), value: r.count, color: SCORE_COLORS[r.score] ?? "#94a3b8" }));
  const unitData = analytics.unitsByStatus.map(r => ({ name: r.status.charAt(0).toUpperCase() + r.status.slice(1), value: r.count, color: STATUS_COLORS[r.status] ?? "#94a3b8" }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Prospects" value={totalLeads} accent />
        <StatCard label="Hot Leads" value={hotCount} accent />
        <StatCard label="Warm Leads" value={warmCount} />
        <StatCard label="Available Units" value={availableUnits} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 border p-6" style={{ background: "hsl(40, 25%, 99%)", borderColor: "hsl(40, 15%, 88%)" }}>
          <div className="text-[9px] tracking-[0.3em] uppercase mb-5 font-medium" style={{ color: "hsl(220, 12%, 50%)" }}>
            Pipeline by Stage
          </div>
          {stageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={stageData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="stage" tick={{ fontSize: 10, fill: "hsl(220, 12%, 55%)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "hsl(220, 12%, 55%)" }} allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: NAVY, border: "1px solid hsl(222,28%,18%)", borderRadius: 2, color: "hsl(40,25%,92%)", fontSize: 12 }} />
                <Bar dataKey="count" fill={CHART_GOLD} radius={[1, 1, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-36 flex items-center justify-center text-sm" style={{ color: "hsl(220, 12%, 60%)" }}>No leads yet</div>
          )}
        </div>

        <div className="border p-6" style={{ background: "hsl(40, 25%, 99%)", borderColor: "hsl(40, 15%, 88%)" }}>
          <div className="text-[9px] tracking-[0.3em] uppercase mb-5 font-medium" style={{ color: "hsl(220, 12%, 50%)" }}>
            Lead Score Mix
          </div>
          {scoreData.length > 0 ? (
            <ResponsiveContainer width="100%" height={140}>
              <PieChart>
                <Pie data={scoreData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={52} innerRadius={28}>
                  {scoreData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Legend iconSize={8} iconType="circle" wrapperStyle={{ fontSize: 11, color: "hsl(220, 12%, 55%)" }} />
                <Tooltip contentStyle={{ background: NAVY, border: "1px solid hsl(222,28%,18%)", borderRadius: 2, color: "hsl(40,25%,92%)", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-36 flex items-center justify-center text-sm" style={{ color: "hsl(220, 12%, 60%)" }}>No leads yet</div>
          )}
        </div>

        <div className="md:col-span-3 border px-6 py-4 flex items-center gap-8" style={{ background: "hsl(40, 25%, 99%)", borderColor: "hsl(40, 15%, 88%)" }}>
          <span className="text-[9px] tracking-[0.3em] uppercase font-medium mr-4" style={{ color: "hsl(220, 12%, 50%)" }}>Unit Inventory</span>
          {unitData.map(u => (
            <div key={u.name} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full inline-block" style={{ background: u.color }} />
              <span className="text-xs" style={{ color: "hsl(220, 12%, 50%)" }}>{u.name}</span>
              <span className="text-sm font-semibold" style={{ color: NAVY }}>{u.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [sort, setSort] = useState<SortState>({ sortBy: "created_at", sortOrder: "desc" });
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const { data: leads, isLoading } = useListLeads(
    { sortBy: sort.sortBy, sortOrder: sort.sortOrder },
    { query: { queryKey: getListLeadsQueryKey({ sortBy: sort.sortBy, sortOrder: sort.sortOrder }) } }
  );

  const filteredLeads = useMemo(() => {
    if (!leads) return [];
    return leads.filter(lead => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!lead.name.toLowerCase().includes(q) && !lead.nationality.toLowerCase().includes(q)) return false;
      }
      if (filters.score !== "all" && lead.score !== filters.score) return false;
      if (filters.stage !== "all" && (lead.stage ?? "new") !== filters.stage) return false;
      if (filters.unitType !== "all" && lead.unitType !== filters.unitType) return false;
      if (filters.budgetRange !== "all" && lead.budgetRange !== filters.budgetRange) return false;
      return true;
    });
  }, [leads, filters]);

  const isFiltered = filters.search !== "" || filters.score !== "all" || filters.stage !== "all" || filters.unitType !== "all" || filters.budgetRange !== "all";

  function handleSort(field: SortBy) {
    setSort(prev => prev.sortBy === field ? { sortBy: field, sortOrder: prev.sortOrder === "asc" ? "desc" : "asc" } : { sortBy: field, sortOrder: "desc" });
  }

  function setFilter<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    setFilters(prev => ({ ...prev, [key]: value }));
  }

  const scoreStyle = (score: string) => ({
    hot: { background: "hsl(0, 85%, 97%)", color: "hsl(0, 72%, 40%)", border: "1px solid hsl(0, 70%, 88%)" },
    warm: { background: "hsl(38, 90%, 97%)", color: "hsl(38, 70%, 36%)", border: "1px solid hsl(38, 70%, 88%)" },
    cold: { background: "hsl(220, 15%, 96%)", color: "hsl(220, 12%, 48%)", border: "1px solid hsl(220, 15%, 88%)" },
  }[score] ?? {});

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto w-full px-8 md:px-12 py-10 space-y-10">

        {/* Page header */}
        <div className="space-y-1">
          <p className="text-[9px] tracking-[0.35em] uppercase font-medium" style={{ color: GOLD }}>
            Sales Command
          </p>
          <h1
            className="text-4xl font-light leading-tight"
            style={{ fontFamily: "var(--app-font-serif)", color: NAVY }}
          >
            Leads Command Centre
          </h1>
          <p className="text-sm" style={{ color: "hsl(220, 12%, 52%)" }}>
            Manage your prospects and prioritise outreach.
          </p>
        </div>

        <AnalyticsSection />

        {/* Prospects table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-[9px] tracking-[0.35em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
              Prospects
            </div>
            {isFiltered && (
              <span className="text-xs" style={{ color: "hsl(220, 12%, 55%)" }}>
                {filteredLeads.length} of {leads?.length ?? 0} showing
              </span>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none" style={{ color: "hsl(220, 12%, 60%)" }} />
              <Input
                value={filters.search}
                onChange={e => setFilter("search", e.target.value)}
                placeholder="Name or nationality…"
                className="pl-9 h-9 text-sm rounded-none border"
                style={{ borderColor: "hsl(40, 15%, 86%)", background: "hsl(40, 25%, 99%)" }}
              />
            </div>

            {[
              { key: "score" as const, placeholder: "All Scores", options: [["all","All Scores"],["hot","Hot"],["warm","Warm"],["cold","Cold"]], width: "w-28" },
              { key: "stage" as const, placeholder: "All Stages", options: [["all","All Stages"], ...STAGE_ORDER.map(s => [s, STAGE_LABELS[s]])], width: "w-32" },
              { key: "unitType" as const, placeholder: "Unit Type", options: [["all","All Types"], ...Object.entries(UNIT_TYPE_LABELS)], width: "w-32" },
              { key: "budgetRange" as const, placeholder: "Budget", options: [["all","All Budgets"], ...Object.entries(BUDGET_LABELS)], width: "w-32" },
            ].map(({ key, options, width }) => (
              <Select key={key} value={filters[key]} onValueChange={v => setFilter(key, v)}>
                <SelectTrigger className={`${width} h-9 text-sm rounded-none border`} style={{ borderColor: "hsl(40, 15%, 86%)", background: "hsl(40, 25%, 99%)" }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {options.map(([val, label]) => (
                    <SelectItem key={val} value={val} className="text-sm">{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ))}

            {isFiltered && (
              <Button variant="ghost" size="sm" onClick={() => setFilters(DEFAULT_FILTERS)} className="h-9 gap-1.5 rounded-none text-xs" style={{ color: "hsl(220, 12%, 55%)" }}>
                <X className="w-3 h-3" /> Clear
              </Button>
            )}
          </div>

          {/* Table */}
          <div className="border overflow-hidden" style={{ borderColor: "hsl(40, 15%, 86%)" }}>
            <Table>
              <TableHeader>
                <TableRow style={{ background: "hsl(40, 20%, 96%)", borderColor: "hsl(40, 15%, 88%)" }}>
                  <TableHead className="text-[9px] tracking-[0.25em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
                    <SortButton label="Score" field="score" sort={sort} onSort={handleSort} />
                  </TableHead>
                  <TableHead className="text-[9px] tracking-[0.25em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
                    Prospect
                  </TableHead>
                  <TableHead className="text-[9px] tracking-[0.25em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
                    <SortButton label="Unit" field="unit_type" sort={sort} onSort={handleSort} />
                  </TableHead>
                  <TableHead className="text-[9px] tracking-[0.25em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
                    <SortButton label="Budget" field="budget_range" sort={sort} onSort={handleSort} />
                  </TableHead>
                  <TableHead className="text-[9px] tracking-[0.25em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
                    <SortButton label="Added" field="created_at" sort={sort} onSort={handleSort} />
                  </TableHead>
                  <TableHead className="text-[9px] tracking-[0.25em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
                    Stage
                  </TableHead>
                  <TableHead className="text-[9px] tracking-[0.25em] uppercase font-medium" style={{ color: "hsl(220, 12%, 52%)" }}>
                    Summary
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {[16, 32, 20, 24, 20, 16, 48].map((w, j) => (
                        <TableCell key={j}><Skeleton className={`h-5 w-${w}`} /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredLeads.length > 0 ? (
                  filteredLeads.map((lead, idx) => (
                    <TableRow
                      key={lead.id}
                      className="cursor-pointer transition-colors"
                      style={idx % 2 === 0 ? { background: "hsl(40, 25%, 99%)" } : { background: "hsl(40, 20%, 97%)" }}
                    >
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <span
                            className="text-[9px] tracking-[0.2em] uppercase font-semibold px-2.5 py-1 inline-block"
                            style={scoreStyle(lead.score)}
                          >
                            {lead.score}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <div className="font-medium text-sm" style={{ color: NAVY }}>{lead.name}</div>
                          <div className="text-xs mt-0.5" style={{ color: "hsl(220, 12%, 55%)" }}>{lead.nationality}</div>
                        </Link>
                      </TableCell>
                      <TableCell><Link href={`/leads/${lead.id}`} className="block text-sm" style={{ color: "hsl(220, 12%, 40%)" }}>{UNIT_TYPE_LABELS[lead.unitType] ?? lead.unitType}</Link></TableCell>
                      <TableCell><Link href={`/leads/${lead.id}`} className="block text-sm" style={{ color: "hsl(220, 12%, 40%)" }}>{BUDGET_LABELS[lead.budgetRange] ?? lead.budgetRange}</Link></TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block text-xs" style={{ color: "hsl(220, 12%, 55%)" }}>
                          {new Date(lead.createdAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <span
                            className="text-[9px] tracking-[0.2em] uppercase px-2.5 py-1 inline-block font-medium"
                            style={{ background: "hsl(40, 20%, 94%)", color: "hsl(220, 15%, 45%)", border: "1px solid hsl(40, 15%, 88%)" }}
                          >
                            {STAGE_LABELS[lead.stage ?? "new"] ?? lead.stage}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <Link href={`/leads/${lead.id}`} className="block truncate text-xs" style={{ color: "hsl(220, 12%, 55%)" }}>{lead.aiSummary ?? "—"}</Link>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-sm" style={{ color: "hsl(220, 12%, 60%)" }}>
                      {isFiltered ? "No prospects match these filters." : "No leads found."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
