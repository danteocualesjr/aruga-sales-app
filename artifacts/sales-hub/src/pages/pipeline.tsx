import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useListLeads, useUpdateLead, getListLeadsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { BUDGET_LABELS, UNIT_TYPE_LABELS, STAGE_LABELS, STAGE_ORDER, type StageKey } from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Lead } from "@workspace/api-client-react";

function ScoreBadge({ score }: { score: string }) {
  return (
    <Badge variant="outline" className={`text-xs
      ${score === "hot" ? "bg-red-500/10 text-red-500 border-red-500/20" : ""}
      ${score === "warm" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : ""}
      ${score === "cold" ? "bg-slate-500/10 text-slate-500 border-slate-500/20" : ""}
    `}>
      {score.toUpperCase()}
    </Badge>
  );
}

function LeadCard({ lead }: { lead: Lead }) {
  const updateLead = useUpdateLead();
  const queryClient = useQueryClient();

  function handleStageChange(stage: StageKey) {
    updateLead.mutate(
      { id: lead.id, data: { stage } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        },
      }
    );
  }

  return (
    <div className="bg-card border border-border rounded-lg p-4 space-y-3 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-2">
        <Link href={`/leads/${lead.id}`} className="font-medium text-sm leading-tight hover:text-primary transition-colors line-clamp-2">
          {lead.name}
        </Link>
        <ScoreBadge score={lead.score} />
      </div>
      <div className="text-xs text-muted-foreground space-y-1">
        <div>{UNIT_TYPE_LABELS[lead.unitType] ?? lead.unitType}</div>
        <div>{BUDGET_LABELS[lead.budgetRange] ?? lead.budgetRange}</div>
      </div>
      <Select
        value={lead.stage ?? "new"}
        onValueChange={(val) => handleStageChange(val as StageKey)}
        disabled={updateLead.isPending}
      >
        <SelectTrigger className="h-7 text-xs bg-muted/50 border-border/50">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STAGE_ORDER.map(s => (
            <SelectItem key={s} value={s} className="text-xs">
              {STAGE_LABELS[s]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

const STAGE_COLORS: Record<StageKey, string> = {
  new: "bg-slate-100 dark:bg-slate-800",
  contacted: "bg-blue-50 dark:bg-blue-950",
  site_visit: "bg-violet-50 dark:bg-violet-950",
  offer: "bg-amber-50 dark:bg-amber-950",
  won: "bg-green-50 dark:bg-green-950",
  lost: "bg-red-50 dark:bg-red-950",
};

const STAGE_HEADER_COLORS: Record<StageKey, string> = {
  new: "text-slate-600",
  contacted: "text-blue-600",
  site_visit: "text-violet-600",
  offer: "text-amber-600",
  won: "text-green-600",
  lost: "text-red-500",
};

export default function Pipeline() {
  const { data: leads, isLoading } = useListLeads();

  const columns = STAGE_ORDER.map(stage => ({
    stage,
    label: STAGE_LABELS[stage],
    leads: (leads ?? []).filter(l => (l.stage ?? "new") === stage),
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Sales Pipeline</h1>
          <p className="text-muted-foreground mt-2">Track each lead through the full sales process.</p>
        </div>

        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {columns.map(({ stage, label, leads: colLeads }) => (
              <div key={stage} className={`w-56 rounded-xl flex flex-col gap-3 p-3 ${STAGE_COLORS[stage]}`}>
                <div className="flex items-center justify-between px-1">
                  <span className={`text-xs font-semibold uppercase tracking-wider ${STAGE_HEADER_COLORS[stage]}`}>
                    {label}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium bg-background/60 rounded-full px-2 py-0.5">
                    {isLoading ? "…" : colLeads.length}
                  </span>
                </div>

                <div className="flex flex-col gap-2 min-h-[120px]">
                  {isLoading ? (
                    Array.from({ length: 2 }).map((_, i) => (
                      <Skeleton key={i} className="h-24 w-full rounded-lg" />
                    ))
                  ) : colLeads.length > 0 ? (
                    colLeads.map(lead => <LeadCard key={lead.id} lead={lead} />)
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground/60 py-4">
                      No leads
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
