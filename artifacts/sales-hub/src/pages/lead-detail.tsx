import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  useGetLead,
  useUpdateLead,
  useAssignUnit,
  useUnassignUnit,
  useListUnits,
  useDraftEmail,
  getGetLeadQueryKey,
  getListLeadsQueryKey,
} from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Mail, Phone, Globe, Calendar, Banknote, Building, Loader2, Link2, Link2Off, MailPlus, Copy, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BUDGET_LABELS, TIMEFRAME_LABELS, UNIT_TYPE_LABELS, STAGE_LABELS, STAGE_ORDER } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { StageKey } from "@/lib/constants";

function LinkedUnitSection({ leadId, unitId }: { leadId: number; unitId: number | null | undefined }) {
  const { data: units } = useListUnits();
  const assignUnit = useAssignUnit();
  const unassignUnit = useUnassignUnit();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedUnitId, setSelectedUnitId] = useState<string>("");

  const linkedUnit = units?.find(u => u.id === unitId);
  const availableUnits = units?.filter(u => u.status === "available") ?? [];

  const grouped: Record<string, typeof availableUnits> = {};
  for (const u of availableUnits) {
    const key = UNIT_TYPE_LABELS[u.unitType] ?? u.unitType;
    grouped[key] = [...(grouped[key] ?? []), u];
  }

  function handleAssign() {
    if (!selectedUnitId) return;
    assignUnit.mutate(
      { id: leadId, data: { unitId: Number(selectedUnitId) } },
      {
        onSuccess: (updated) => {
          queryClient.setQueryData(getGetLeadQueryKey(leadId), updated);
          queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          setSelectedUnitId("");
          toast({ title: "Unit linked successfully" });
        },
        onError: (err: unknown) => {
          const msg = err instanceof Error ? err.message : "Could not link unit";
          toast({ title: "Failed to link unit", description: msg, variant: "destructive" });
        },
      }
    );
  }

  function handleUnassign() {
    unassignUnit.mutate(
      { id: leadId },
      {
        onSuccess: (updated) => {
          queryClient.setQueryData(getGetLeadQueryKey(leadId), updated);
          queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          toast({ title: "Unit unlinked" });
        },
      }
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-serif flex items-center gap-2">
          <Link2 className="w-4 h-4" /> Linked Unit
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {linkedUnit ? (
          <div className="flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20">
            <div>
              <div className="font-medium text-sm">{linkedUnit.name}</div>
              <div className="text-xs text-muted-foreground">
                {linkedUnit.building}{linkedUnit.floor != null ? ` · Floor ${linkedUnit.floor}` : ""}
              </div>
              <Badge variant="outline" className="mt-1 text-xs bg-amber-500/10 text-amber-500 border-amber-500/20">
                Reserved
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleUnassign}
              disabled={unassignUnit.isPending}
              className="text-muted-foreground hover:text-destructive"
            >
              <Link2Off className="w-4 h-4 mr-1" />
              {unassignUnit.isPending ? "Unlinking…" : "Unlink"}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">No unit linked. Select an available unit to reserve it for this lead.</p>
            {availableUnits.length === 0 ? (
              <p className="text-sm text-amber-600 font-medium">No available units at this time.</p>
            ) : (
              <div className="flex gap-2">
                <Select value={selectedUnitId} onValueChange={setSelectedUnitId}>
                  <SelectTrigger className="flex-1 text-sm">
                    <SelectValue placeholder="Select available unit…" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(grouped).map(([type, typeUnits]) => (
                      <div key={type}>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {type}
                        </div>
                        {typeUnits.map(u => (
                          <SelectItem key={u.id} value={String(u.id)} className="text-sm">
                            {u.name} {u.building ? `· ${u.building}` : ""}{u.floor != null ? ` · Fl ${u.floor}` : ""}
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  onClick={handleAssign}
                  disabled={!selectedUnitId || assignUnit.isPending}
                  size="sm"
                >
                  {assignUnit.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Link"}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function DraftEmailModal({ leadId, leadName, open, onClose }: {
  leadId: number;
  leadName: string;
  open: boolean;
  onClose: () => void;
}) {
  const draftEmail = useDraftEmail();
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open && !draft) {
      draftEmail.mutate(
        { id: leadId },
        {
          onSuccess: (res) => setDraft(res.draft),
          onError: () => {
            toast({ title: "Failed to draft email", description: "AI service unavailable.", variant: "destructive" });
            onClose();
          },
        }
      );
    }
  }, [open]);

  function handleCopy() {
    navigator.clipboard.writeText(draft).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied to clipboard" });
    });
  }

  function handleClose() {
    setDraft("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2">
            <MailPlus className="w-5 h-5 text-primary" />
            Draft Follow-Up Email
          </DialogTitle>
          <DialogDescription>
            AI-generated email for {leadName}. Review and edit before copying to your email client.
          </DialogDescription>
        </DialogHeader>

        {draftEmail.isPending ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Crafting a personalized email…</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              className="min-h-[280px] font-mono text-sm resize-none"
              placeholder="Generating draft…"
            />
            <div className="flex justify-between items-center">
              <p className="text-xs text-muted-foreground">Edit the draft above before copying</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleClose}>
                  Discard
                </Button>
                <Button size="sm" onClick={handleCopy} disabled={!draft}>
                  {copied ? (
                    <><Check className="w-4 h-4 mr-1.5" /> Copied!</>
                  ) : (
                    <><Copy className="w-4 h-4 mr-1.5" /> Copy to Clipboard</>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function LeadDetail() {
  const [, params] = useRoute("/leads/:id");
  const id = Number(params?.id);

  const { data: lead, isLoading } = useGetLead(id, { query: { enabled: !!id, queryKey: getGetLeadQueryKey(id) } });
  const updateLead = useUpdateLead();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [notes, setNotes] = useState("");
  const initRef = useRef(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);

  useEffect(() => {
    if (lead && !initRef.current) {
      setNotes(lead.brokerNotes ?? "");
      initRef.current = true;
    }
  }, [lead]);

  function handleSaveNotes() {
    updateLead.mutate(
      { id, data: { brokerNotes: notes } },
      {
        onSuccess: (updatedData) => {
          toast({ title: "Notes saved successfully" });
          queryClient.setQueryData(getGetLeadQueryKey(id), updatedData);
        },
      }
    );
  }

  function handleStageChange(stage: StageKey) {
    updateLead.mutate(
      { id, data: { stage } },
      {
        onSuccess: (updatedData) => {
          toast({ title: "Stage updated" });
          queryClient.setQueryData(getGetLeadQueryKey(id), updatedData);
          queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        },
      }
    );
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!lead) return null;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <Link href="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>

          <div className="flex items-start justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-serif text-4xl font-semibold tracking-tight">{lead.name}</h1>
              <div className="flex items-center gap-4 mt-3 text-muted-foreground flex-wrap">
                <span className="flex items-center gap-1.5 text-sm"><Mail className="w-4 h-4" /> {lead.email}</span>
                <span className="flex items-center gap-1.5 text-sm"><Phone className="w-4 h-4" /> {lead.phone}</span>
                <span className="flex items-center gap-1.5 text-sm"><Globe className="w-4 h-4" /> {lead.nationality}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEmailModalOpen(true)}
                className="gap-2"
              >
                <MailPlus className="w-4 h-4" />
                Draft Follow-Up Email
              </Button>
              <Select value={lead.stage ?? "new"} onValueChange={handleStageChange}>
                <SelectTrigger className="w-40 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STAGE_ORDER.map(s => (
                    <SelectItem key={s} value={s} className="text-sm">{STAGE_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Badge
                variant="outline"
                className={`text-sm px-3 py-1 uppercase tracking-widest
                  ${lead.score === "hot" ? "bg-red-500/10 text-red-500 border-red-500/20" : ""}
                  ${lead.score === "warm" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : ""}
                  ${lead.score === "cold" ? "bg-slate-500/10 text-slate-500 border-slate-500/20" : ""}
                `}
              >
                {lead.score} Lead
              </Badge>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-serif text-primary">AI Prospect Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground leading-relaxed">{lead.aiSummary ?? "No summary available."}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-serif">Broker Notes</CardTitle>
                <Button onClick={handleSaveNotes} disabled={updateLead.isPending} size="sm">
                  {updateLead.isPending ? "Saving..." : "Save Notes"}
                </Button>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add your notes from calls, preferences, or specific requests here..."
                  className="min-h-[180px] resize-none"
                />
              </CardContent>
            </Card>

            <LinkedUnitSection leadId={id} unitId={lead.unitId} />
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-serif">Interest Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Building className="w-3 h-3" /> Unit Preference
                  </div>
                  <div className="font-medium text-lg">{UNIT_TYPE_LABELS[lead.unitType]}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Banknote className="w-3 h-3" /> Budget Range
                  </div>
                  <div className="font-medium text-lg">{BUDGET_LABELS[lead.budgetRange]}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" /> Timeline
                  </div>
                  <div className="font-medium text-lg">{TIMEFRAME_LABELS[lead.timeframe]}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <DraftEmailModal
        leadId={id}
        leadName={lead.name}
        open={emailModalOpen}
        onClose={() => setEmailModalOpen(false)}
      />
    </DashboardLayout>
  );
}
