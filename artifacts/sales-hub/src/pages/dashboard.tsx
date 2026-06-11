import { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useListLeads, getListLeadsQueryKey } from "@workspace/api-client-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BUDGET_LABELS, TIMEFRAME_LABELS, UNIT_TYPE_LABELS } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";

type SortBy = "score" | "created_at" | "budget_range" | "unit_type";
type SortOrder = "asc" | "desc";

interface SortState {
  sortBy: SortBy;
  sortOrder: SortOrder;
}

function SortButton({
  label,
  field,
  sort,
  onSort,
}: {
  label: string;
  field: SortBy;
  sort: SortState;
  onSort: (field: SortBy) => void;
}) {
  const active = sort.sortBy === field;
  return (
    <button
      onClick={() => onSort(field)}
      className="flex items-center gap-1 font-medium text-left hover:text-foreground transition-colors"
      data-testid={`sort-${field}`}
    >
      {label}
      {active ? (
        sort.sortOrder === "asc" ? (
          <ArrowUp className="w-3 h-3" />
        ) : (
          <ArrowDown className="w-3 h-3" />
        )
      ) : (
        <ArrowUpDown className="w-3 h-3 opacity-40" />
      )}
    </button>
  );
}

export default function Dashboard() {
  const [sort, setSort] = useState<SortState>({ sortBy: "created_at", sortOrder: "desc" });

  const { data: leads, isLoading } = useListLeads(
    { sortBy: sort.sortBy, sortOrder: sort.sortOrder },
    { query: { queryKey: getListLeadsQueryKey({ sortBy: sort.sortBy, sortOrder: sort.sortOrder }) } }
  );

  function handleSort(field: SortBy) {
    setSort(prev =>
      prev.sortBy === field
        ? { sortBy: field, sortOrder: prev.sortOrder === "asc" ? "desc" : "asc" }
        : { sortBy: field, sortOrder: "desc" }
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Leads Command Center</h1>
          <p className="text-muted-foreground mt-2">Manage your prospects and prioritize outreach.</p>
        </div>

        <div className="bg-card rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  <SortButton label="Score" field="score" sort={sort} onSort={handleSort} />
                </TableHead>
                <TableHead>Prospect</TableHead>
                <TableHead>
                  <SortButton label="Unit Interest" field="unit_type" sort={sort} onSort={handleSort} />
                </TableHead>
                <TableHead>
                  <SortButton label="Budget" field="budget_range" sort={sort} onSort={handleSort} />
                </TableHead>
                <TableHead>
                  <SortButton label="Date Added" field="created_at" sort={sort} onSort={handleSort} />
                </TableHead>
                <TableHead>Timeline</TableHead>
                <TableHead>Summary</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32 mb-1" /><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-48" /></TableCell>
                  </TableRow>
                ))
              ) : leads && leads.length > 0 ? (
                leads.map(lead => (
                  <TableRow
                    key={lead.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    data-testid={`row-lead-${lead.id}`}
                  >
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        <Badge
                          variant="outline"
                          className={`
                            ${lead.score === "hot" ? "bg-red-500/10 text-red-500 border-red-500/20" : ""}
                            ${lead.score === "warm" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : ""}
                            ${lead.score === "cold" ? "bg-slate-500/10 text-slate-500 border-slate-500/20" : ""}
                          `}
                          data-testid={`badge-score-${lead.id}`}
                        >
                          {lead.score.toUpperCase()}
                        </Badge>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        <div className="font-medium" data-testid={`text-name-${lead.id}`}>{lead.name}</div>
                        <div className="text-xs text-muted-foreground">{lead.nationality}</div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        {UNIT_TYPE_LABELS[lead.unitType] ?? lead.unitType}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        {BUDGET_LABELS[lead.budgetRange] ?? lead.budgetRange}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block text-sm text-muted-foreground">
                        {new Date(lead.createdAt).toLocaleDateString("en-PH", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/leads/${lead.id}`} className="block">
                        {TIMEFRAME_LABELS[lead.timeframe] ?? lead.timeframe}
                      </Link>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-sm text-muted-foreground">
                      <Link href={`/leads/${lead.id}`} className="block truncate">
                        {lead.aiSummary ?? "No summary yet"}
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No leads found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
