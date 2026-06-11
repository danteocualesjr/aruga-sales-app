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
import { ArrowUp, ArrowDown, ArrowUpDown, Flame, Thermometer, Snowflake, TrendingUp, Search, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts";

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

function AnalyticsSection() {
  const { data: analytics, isLoading } = useGetAnalyticsSummary();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[0, 1, 2].map(i => <Skeleton key={i} className="h-48 rounded-lg" />)}
      </div>
    );
  }

  if (!analytics) return null;

  const totalLeads = analytics.leadsByScore.reduce((s, r) => s + r.count, 0);
  const hotCount = analytics.leadsByScore.find(r => r.score === "hot")?.count ?? 0;
  const warmCount = analytics.leadsByScore.find(r => r.score === "warm")?.count ?? 0;
  const availableUnits = analytics.unitsByStatus.find(r => r.status === "available")?.count ?? 0;

  const stageData = analytics.leadsByStage.map(r => ({
    stage: STAGE_LABELS[r.stage] ?? r.stage,
    count: r.count,
  }));

  const scoreData = analytics.leadsByScore.map(r => ({
    name: r.score.charAt(0).toUpperCase() + r.score.slice(1),
    value: r.count,
    color: SCORE_COLORS[r.score] ?? "#94a3b8",
  }));

  const unitData = analytics.unitsByStatus.map(r => ({
    name: r.status.charAt(0).toUpperCase() + r.status.slice(1),
    value: r.count,
    color: STATUS_COLORS[r.status] ?? "#94a3b8",
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 text-muted-foreground text-sm mb-1"><TrendingUp className="w-4 h-4" /> Total Leads</div>
          <div className="text-3xl font-semibold font-serif">{totalLeads}</div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-500 text-sm mb-1"><Flame className="w-4 h-4" /> Hot Leads</div>
          <div className="text-3xl font-semibold font-serif text-red-500">{hotCount}</div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 text-amber-500 text-sm mb-1"><Thermometer className="w-4 h-4" /> Warm Leads</div>
          <div className="text-3xl font-semibold font-serif text-amber-500">{warmCount}</div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 text-green-500 text-sm mb-1"><Snowflake className="w-4 h-4" /> Available Units</div>
          <div className="text-3xl font-semibold font-serif text-green-500">{availableUnits}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-card border border-border rounded-lg p-5">
          <h3 className="font-serif text-base font-semibold mb-4 text-muted-foreground uppercase tracking-wider text-xs">Pipeline by Stage</h3>
          {stageData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={stageData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No leads yet</div>
          )}
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <h3 className="font-serif text-base font-semibold mb-4 text-muted-foreground uppercase tracking-wider text-xs">Lead Score Mix</h3>
          {scoreData.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={scoreData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={55} innerRadius={30}>
                  {scoreData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-muted-foreground text-sm">No leads yet</div>
          )}
        </div>

        <div className="md:col-span-3 bg-card border border-border rounded-lg p-5">
          <h3 className="font-serif text-base font-semibold mb-4 text-muted-foreground uppercase tracking-wider text-xs">Unit Inventory</h3>
          <div className="flex gap-6">
            {unitData.map(u => (
              <div key={u.name} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full inline-block" style={{ background: u.color }} />
                <span className="text-sm text-muted-foreground">{u.name}</span>
                <span className="text-sm font-semibold">{u.value}</span>
              </div>
            ))}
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
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Leads Command Center</h1>
          <p className="text-muted-foreground mt-2">Manage your prospects and prioritize outreach.</p>
        </div>

        <AnalyticsSection />

        <div className="space-y-3">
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
              <SelectTrigger className="w-32 h-9 text-sm">
                <SelectValue placeholder="Score" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Scores</SelectItem>
                <SelectItem value="hot">🔴 Hot</SelectItem>
                <SelectItem value="warm">🟡 Warm</SelectItem>
                <SelectItem value="cold">⚪ Cold</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filters.stage} onValueChange={v => setFilter("stage", v)}>
              <SelectTrigger className="w-36 h-9 text-sm">
                <SelectValue placeholder="Stage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Stages</SelectItem>
                {STAGE_ORDER.map(s => (
                  <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.unitType} onValueChange={v => setFilter("unitType", v)}>
              <SelectTrigger className="w-36 h-9 text-sm">
                <SelectValue placeholder="Unit Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Unit Types</SelectItem>
                {Object.entries(UNIT_TYPE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filters.budgetRange} onValueChange={v => setFilter("budgetRange", v)}>
              <SelectTrigger className="w-36 h-9 text-sm">
                <SelectValue placeholder="Budget" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Budgets</SelectItem>
                {Object.entries(BUDGET_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {isFiltered && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 gap-1.5 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
                Clear
              </Button>
            )}

            {isFiltered && (
              <span className="text-xs text-muted-foreground ml-auto">
                {filteredLeads.length} of {leads?.length ?? 0} prospects
              </span>
            )}
          </div>

          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead><SortButton label="Score" field="score" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead>Prospect</TableHead>
                  <TableHead><SortButton label="Unit Interest" field="unit_type" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead><SortButton label="Budget" field="budget_range" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead><SortButton label="Date Added" field="created_at" sort={sort} onSort={handleSort} /></TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Summary</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {[16, 32, 20, 24, 20, 16, 48].map((w, j) => (
                        <TableCell key={j}><Skeleton className={`h-6 w-${w}`} /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : filteredLeads.length > 0 ? (
                  filteredLeads.map(lead => (
                    <TableRow key={lead.id} className="cursor-pointer hover:bg-muted/50 transition-colors">
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <Badge variant="outline" className={`
                            ${lead.score === "hot" ? "bg-red-500/10 text-red-500 border-red-500/20" : ""}
                            ${lead.score === "warm" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : ""}
                            ${lead.score === "cold" ? "bg-slate-500/10 text-slate-500 border-slate-500/20" : ""}
                          `}>
                            {lead.score.toUpperCase()}
                          </Badge>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <div className="font-medium">{lead.name}</div>
                          <div className="text-xs text-muted-foreground">{lead.nationality}</div>
                        </Link>
                      </TableCell>
                      <TableCell><Link href={`/leads/${lead.id}`} className="block">{UNIT_TYPE_LABELS[lead.unitType] ?? lead.unitType}</Link></TableCell>
                      <TableCell><Link href={`/leads/${lead.id}`} className="block">{BUDGET_LABELS[lead.budgetRange] ?? lead.budgetRange}</Link></TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block text-sm text-muted-foreground">
                          {new Date(lead.createdAt).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} className="block">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium">
                            {STAGE_LABELS[lead.stage ?? "new"] ?? lead.stage}
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                        <Link href={`/leads/${lead.id}`} className="block truncate">{lead.aiSummary ?? "No summary yet"}</Link>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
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
