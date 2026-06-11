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
import { ArrowUp, ArrowDown, ArrowUpDown, Flame, Thermometer, Snowflake, TrendingUp, Search, X, Building2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

type SortBy = "score" | "created_at" | "budget_range" | "unit_type";
type SortOrder = "asc" | "desc";

interface SortState {
  sortBy: SortBy;
  sortOrder: SortOrder;
}

interface FilterState {
  search: string;
  score: string;
  stage: string;
  unitType: string;
  budgetRange: string;
}

const DEFAULT_FILTERS: FilterState = {
  search: "",
  score: "all",
  stage: "all",
  unitType: "all",
  budgetRange: "all",
};

function SortButton({ label, field, sort, onSort }: {
  label: string; field: SortBy; sort: SortState; onSort: (field: SortBy) => void;
}) {
  const active = sort.sortBy === field;
  return (
    <button onClick={() => onSort(field)} className="flex items-center gap-1 font-medium text-left hover:text-foreground transition-colors">
      {label}
      {active ? sort.sortOrder === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" /> : <ArrowUpDown className="w-3 h-3 opacity-40" />}
    </button>
  );
}

const SCORE_COLORS: Record<string, string> = { hot: "#ef4444", warm: "#f59e0b", cold: "#94a3b8" };
const STATUS_COLORS: Record<string, string> = { available: "#22c55e", reserved: "#f59e0b", sold: "#94a3b8" };

function DonutChart({ data }: { data: { name: string; value: number; color: string }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return null;
  const size = 140;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 58;
  const innerR = 34;
  const gap = 0.04;

  let currentAngle = -Math.PI / 2;
  const paths = data.map(d => {
    const angle = (d.value / total) * 2 * Math.PI - gap;
    const startAngle = currentAngle + gap / 2;
    const endAngle = startAngle + angle;
    currentAngle += (d.value / total) * 2 * Math.PI;
    const x1 = cx + outerR * Math.cos(startAngle);
    const y1 = cy + outerR * Math.sin(startAngle);
    const x2 = cx + outerR * Math.cos(endAngle);
    const y2 = cy + outerR * Math.sin(endAngle);
    const x3 = cx + innerR * Math.cos(endAngle);
    const y3 = cy + innerR * Math.sin(endAngle);
    const x4 = cx + innerR * Math.cos(startAngle);
    const y4 = cy + innerR * Math.sin(startAngle);
    const large = angle > Math.PI ? 1 : 0;
    return {
      path: `M${x1},${y1} A${outerR},${outerR} 0 ${large},1 ${x2},${y2} L${x3},${y3} A${innerR},${innerR} 0 ${large},0 ${x4},${y4}Z`,
      color: d.color,
    };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block", margin: "0 auto" }}>
      {paths.map((p, i) => <path key={i} d={p.path} fill={p.color} />)}
    </svg>
  );
}

function StatCard({
  icon, label, value, color, accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  color: string;
  accent: string;
}) {
  return (
    <div className={`bg-card border border-border rounded-xl p-5 relative overflow-hidden`}>
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${accent}`} />
      <div className={`flex items-center gap-2 text-sm mb-3 ${color}`}>
        {icon}
        <span className="font-medium tracking-wide text-xs uppercase">{label}</span>
      </div>
      <div className={`text-4xl font-serif font-semibold ${color}`}>{value}</div>
    </div>
  );
}

function AnalyticsSection() {
  const { data: analytics, isLoading } = useGetAnalyticsSummary();

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
      </div>
    );
  }

  if (!analytics) return null;

  const totalLeads = analytics.leadsByScore.reduce((s, r) => s + r.count, 0);
  const hotCount = analytics.leadsByScore.find(r => r.score === "hot")?.count ?? 0;
  const warmCount = analytics.leadsByScore.find(r => r.score === "warm")?.count ?? 0;
  const availableUnits = analytics.unitsByStatus.find(r => r.status === "available")?.count ?? 0;
  const reservedUnits = analytics.unitsByStatus.find(r => r.status === "reserved")?.count ?? 0;
  const soldUnits = analytics.unitsByStatus.find(r => r.status === "sold")?.count ?? 0;

  const stageData = analytics.leadsByStage.map(r => ({
    stage: STAGE_LABELS[r.stage] ?? r.stage,
    count: r.count,
  }));

  const scoreData = analytics.leadsByScore
    .filter(r => r.count > 0)
    .map(r => ({
      name: r.score.charAt(0).toUpperCase() + r.score.slice(1),
      value: r.count,
      color: SCORE_COLORS[r.score] ?? "#94a3b8",
    }));

  return (
    <div className="space-y-4">
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={<TrendingUp className="w-4 h-4" />}
          label="Total Leads"
          value={totalLeads}
          color="text-foreground"
          accent="bg-border"
        />
        <StatCard
          icon={<Flame className="w-4 h-4" />}
          label="Hot Leads"
          value={hotCount}
          color="text-red-500"
          accent="bg-red-500"
        />
        <StatCard
          icon={<Thermometer className="w-4 h-4" />}
          label="Warm Leads"
          value={warmCount}
          color="text-amber-500"
          accent="bg-amber-500"
        />
        <StatCard
          icon={<Snowflake className="w-4 h-4" />}
          label="Available Units"
          value={availableUnits}
          color="text-emerald-500"
          accent="bg-emerald-500"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pipeline bar chart */}
        <div className="md:col-span-2 bg-card border border-border rounded-xl p-5">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-4">Pipeline by Stage</p>
          {stageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stageData} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} allowDecimals={false} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12 }}
                  cursor={{ fill: "hsl(var(--muted))" }}
                />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-muted-foreground text-sm">No leads yet</div>
          )}
        </div>

        {/* Score mix donut */}
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground mb-4">Lead Score Mix</p>
          {scoreData.length > 0 ? (
            <div className="flex flex-col items-center gap-3 pt-1">
              <DonutChart data={scoreData} />
              <div className="flex gap-4 justify-center">
                {scoreData.map(entry => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: entry.color }} />
                    <span className="text-xs text-muted-foreground">{entry.name}</span>
                    <span className="text-xs font-semibold">{entry.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-44 flex items-center justify-center text-muted-foreground text-sm">No leads yet</div>
          )}
        </div>
      </div>

      {/* Inventory strip */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex flex-wrap items-center gap-6">
          <p className="text-xs font-medium tracking-widest uppercase text-muted-foreground">Unit Inventory</p>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span className="text-sm text-muted-foreground">Available</span>
              <span className="text-sm font-semibold">{availableUnits}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-sm text-muted-foreground">Reserved</span>
              <span className="text-sm font-semibold">{reservedUnits}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
              <span className="text-sm text-muted-foreground">Sold</span>
              <span className="text-sm font-semibold">{soldUnits}</span>
            </div>
          </div>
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

  const isFiltered =
    filters.search !== "" ||
    filters.score !== "all" ||
    filters.stage !== "all" ||
    filters.unitType !== "all" ||
    filters.budgetRange !== "all";

  function handleSort(field: SortBy) {
    setSort(prev =>
      prev.sortBy === field
        ? { sortBy: field, sortOrder: prev.sortOrder === "asc" ? "desc" : "asc" }
        : { sortBy: field, sortOrder: "desc" }
    );
  }

  function setFilter<K extends keyof FilterState>(key: K, value: FilterState[K]) {
    setFilters(prev => ({ ...prev, [key]: value }));
  }

  function clearFilters() {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight">Leads Command Center</h1>
            <p className="text-muted-foreground mt-1 text-sm">Manage your prospects and prioritize outreach.</p>
          </div>
        </div>

        <AnalyticsSection />

        {/* Prospects table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-sm font-medium text-muted-foreground tracking-widest uppercase">
              Prospects
              {isFiltered && <span className="ml-2 text-foreground">{filteredLeads.length} / {leads?.length ?? 0}</span>}
            </h2>
          </div>

          {/* Filter bar */}
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                value={filters.search}
                onChange={e => setFilter("search", e.target.value)}
                placeholder="Search by name or nationality…"
                className="pl-9 text-sm h-9"
              />
            </div>

            <Select value={filters.score} onValueChange={v => setFilter("score", v)}>
              <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="Score" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Scores</SelectItem>
                <SelectItem value="hot">🔴 Hot</SelectItem>
                <SelectItem value="warm">🟡 Warm</SelectItem>
                <SelectItem value="cold">⚪ Cold</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.stage} onValueChange={v => setFilter("stage", v)}>
              <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="Stage" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                {STAGE_ORDER.map(s => (
                  <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.unitType} onValueChange={v => setFilter("unitType", v)}>
              <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="Unit Type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Unit Types</SelectItem>
                {Object.entries(UNIT_TYPE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.budgetRange} onValueChange={v => setFilter("budgetRange", v)}>
              <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="Budget" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Budgets</SelectItem>
                {Object.entries(BUDGET_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {isFiltered && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 gap-1.5 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" /> Clear
              </Button>
            )}
          </div>

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="w-20"><SortButton label="Score" field="score" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead>Prospect</TableHead>
                  <TableHead><SortButton label="Unit Interest" field="unit_type" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead><SortButton label="Budget" field="budget_range" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead><SortButton label="Date Added" field="created_at" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead className="w-[200px]">Summary</TableHead>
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
                  filteredLeads.map(lead => (
                    <TableRow key={lead.id} className="cursor-pointer hover:bg-muted/40 transition-colors group">
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <Badge variant="outline" className={`text-[10px] font-semibold tracking-wider px-2 py-0.5
                            ${lead.score === "hot" ? "bg-red-500/10 text-red-500 border-red-500/20" : ""}
                            ${lead.score === "warm" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : ""}
                            ${lead.score === "cold" ? "bg-slate-500/10 text-slate-400 border-slate-500/20" : ""}
                          `}>
                            {lead.score.toUpperCase()}
                          </Badge>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <div className="font-medium group-hover:text-primary transition-colors">{lead.name}</div>
                          <div className="text-xs text-muted-foreground">{lead.nationality}</div>
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm">
                        <Link href={`/leads/${lead.id}`} className="block">{UNIT_TYPE_LABELS[lead.unitType] ?? lead.unitType}</Link>
                      </TableCell>
                      <TableCell className="text-sm">
                        <Link href={`/leads/${lead.id}`} className="block">{BUDGET_LABELS[lead.budgetRange] ?? lead.budgetRange}</Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block text-sm text-muted-foreground">
                          {new Date(lead.createdAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <span className="text-xs px-2.5 py-1 rounded-full bg-muted text-muted-foreground font-medium">
                            {STAGE_LABELS[lead.stage ?? "new"] ?? lead.stage}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-[200px]">
                        <Link href={`/leads/${lead.id}`} className="block truncate text-sm text-muted-foreground">
                          {lead.aiSummary ?? "No summary yet"}
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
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
