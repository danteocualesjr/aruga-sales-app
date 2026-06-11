import { DashboardLayout } from "@/components/layout/dashboard-layout";
import {
  useGetLead,
  useUpdateLead,
  useDeleteLead,
  useAssignUnit,
  useUnassignUnit,
  useListUnits,
  useDraftEmail,
  useListActivities,
  useLogActivity,
  useGenerateProposal,
  getGetLeadQueryKey,
  getListLeadsQueryKey,
  getListActivitiesQueryKey,
} from "@workspace/api-client-react";
import { useRoute, Link, useLocation } from "wouter";
import {
  ArrowLeft, Mail, Phone, Globe, Calendar, Banknote, Building,
  Loader2, Link2, Link2Off, MailPlus, Copy, Check, Pencil, Trash2,
  AlertTriangle, Phone as PhoneIcon, MapPin, FileText, GitBranch,
  MessageSquare, ScrollText, Sparkles, ChevronDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BUDGET_LABELS, TIMEFRAME_LABELS, UNIT_TYPE_LABELS, STAGE_LABELS, STAGE_ORDER } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { StageKey } from "@/lib/constants";
import type { Lead, Activity } from "@workspace/api-client-react";

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  call: <PhoneIcon className="w-3.5 h-3.5" />,
  email: <Mail className="w-3.5 h-3.5" />,
  site_visit: <MapPin className="w-3.5 h-3.5" />,
  note: <FileText className="w-3.5 h-3.5" />,
  stage_change: <GitBranch className="w-3.5 h-3.5" />,
};

const ACTIVITY_LABELS: Record<string, string> = {
  call: "Call",
  email: "Email",
  site_visit: "Site Visit",
  note: "Note",
  stage_change: "Stage Change",
};

const ACTIVITY_COLORS: Record<string, string> = {
  call: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  email: "bg-violet-500/10 text-violet-600 border-violet-500/20",
  site_visit: "bg-green-500/10 text-green-600 border-green-500/20",
  note: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  stage_change: "bg-slate-500/10 text-slate-600 border-slate-500/20",
};

function ActivityTimeline({ leadId }: { leadId: number }) {
  const { data: activities, isLoading } = useListActivities(leadId);
  const logActivity = useLogActivity();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [type, setType] = useState("call");
  const [content, setContent] = useState("");
  const [showAll, setShowAll] = useState(false);

  const INITIAL_SHOW = 5;
  const displayedActivities = showAll ? (activities ?? []) : (activities ?? []).slice(0, INITIAL_SHOW);

  function handleLog() {
    if (!content.trim()) return;
    logActivity.mutate(
      { id: leadId, data: { type: type as Activity["type"], content: content.trim() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey(leadId) });
          setContent("");
          toast({ title: "Activity logged" });
        },
        onError: () => {
          toast({ title: "Failed to log activity", variant: "destructive" });
        },
      }
    );
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleLog();
    }
  }

  function formatRelativeTime(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return "yesterday";
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString("en-PH", { month: "short", day: "numeric" });
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-serif flex items-center gap-2">
          <ScrollText className="w-4 h-4" /> Activity Timeline
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-36 text-sm flex-shrink-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ACTIVITY_LABELS).filter(([k]) => k !== "stage_change").map(([k, v]) => (
                <SelectItem key={k} value={k} className="text-sm">{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            value={content}
            onChange={e => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Log a touchpoint… (Enter to save)"
            className="text-sm flex-1"
            disabled={logActivity.isPending}
          />
          <Button
            size="sm"
            onClick={handleLog}
            disabled={!content.trim() || logActivity.isPending}
            className="flex-shrink-0"
          >
            {logActivity.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Log"}
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-3 items-start animate-pulse">
                <div className="w-7 h-7 rounded-full bg-muted flex-shrink-0" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 bg-muted rounded w-24" />
                  <div className="h-3 bg-muted rounded w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (activities ?? []).length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No activity yet. Log your first touchpoint above.</p>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute left-3.5 top-0 bottom-0 w-px bg-border" />
            <div className="space-y-4">
              {displayedActivities.map(activity => (
                <div key={activity.id} className="flex gap-3 items-start relative">
                  <div className={`w-7 h-7 rounded-full border flex items-center justify-center flex-shrink-0 z-10 bg-background ${ACTIVITY_COLORS[activity.type] ?? "bg-muted text-muted-foreground border-border"}`}>
                    {ACTIVITY_ICONS[activity.type]}
                  </div>
                  <div className="flex-1 pb-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold uppercase tracking-wide text-foreground">
                        {ACTIVITY_LABELS[activity.type] ?? activity.type}
                      </span>
                      <span className="text-xs text-muted-foreground">{formatRelativeTime(activity.createdAt)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{activity.content}</p>
                  </div>
                </div>
              ))}
            </div>

            {!showAll && (activities ?? []).length > INITIAL_SHOW && (
              <button
                onClick={() => setShowAll(true)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground mt-3 ml-10 transition-colors"
              >
                <ChevronDown className="w-3 h-3" />
                Show {(activities?.length ?? 0) - INITIAL_SHOW} more
              </button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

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
            <Button variant="ghost" size="sm" onClick={handleUnassign} disabled={unassignUnit.isPending} className="text-muted-foreground hover:text-destructive">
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
                  <SelectTrigger className="flex-1 text-sm"><SelectValue placeholder="Select available unit…" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(grouped).map(([type, typeUnits]) => (
                      <div key={type}>
                        <div className="px-2 py-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{type}</div>
                        {typeUnits.map(u => (
                          <SelectItem key={u.id} value={String(u.id)} className="text-sm">
                            {u.name} {u.building ? `· ${u.building}` : ""}{u.floor != null ? ` · Fl ${u.floor}` : ""}
                          </SelectItem>
                        ))}
                      </div>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAssign} disabled={!selectedUnitId || assignUnit.isPending} size="sm">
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

function DraftEmailModal({ leadId, leadName, open, onClose }: { leadId: number; leadName: string; open: boolean; onClose: () => void }) {
  const draftEmail = useDraftEmail();
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open && !draft) {
      draftEmail.mutate({ id: leadId }, {
        onSuccess: (res) => setDraft(res.draft),
        onError: () => { toast({ title: "Failed to draft email", description: "AI service unavailable.", variant: "destructive" }); onClose(); },
      });
    }
  }, [open]);

  function handleCopy() {
    navigator.clipboard.writeText(draft).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Copied to clipboard" });
    });
  }

  function handleClose() { setDraft(""); onClose(); }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2"><MailPlus className="w-5 h-5 text-primary" />Draft Follow-Up Email</DialogTitle>
          <DialogDescription>AI-generated email for {leadName}. Review and edit before copying.</DialogDescription>
        </DialogHeader>
        {draftEmail.isPending ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Crafting a personalized email…</p>
          </div>
        ) : (
          <div className="space-y-4">
            <Textarea value={draft} onChange={e => setDraft(e.target.value)} className="min-h-[280px] font-mono text-sm resize-none" />
            <div className="flex justify-between items-center">
              <p className="text-xs text-muted-foreground">Edit before copying</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleClose}>Discard</Button>
                <Button size="sm" onClick={handleCopy} disabled={!draft}>
                  {copied ? <><Check className="w-4 h-4 mr-1.5" />Copied!</> : <><Copy className="w-4 h-4 mr-1.5" />Copy to Clipboard</>}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ProposalModal({ leadId, leadName, open, onClose }: { leadId: number; leadName: string; open: boolean; onClose: () => void }) {
  const generateProposal = useGenerateProposal();
  const [proposal, setProposal] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open && !proposal) {
      generateProposal.mutate({ id: leadId }, {
        onSuccess: (res) => setProposal(res.proposal),
        onError: () => { toast({ title: "Failed to generate proposal", description: "AI service unavailable.", variant: "destructive" }); onClose(); },
      });
    }
  }, [open]);

  function handleCopy() {
    navigator.clipboard.writeText(proposal).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: "Proposal copied" });
    });
  }

  function handleClose() { setProposal(""); onClose(); }

  function renderProposal(text: string) {
    return text.split("\n").map((line, i) => {
      const boldMatch = line.match(/^\*\*(.+?)\*\*(.*)$/);
      if (boldMatch) {
        return (
          <div key={i} className="mt-4 first:mt-0">
            <h4 className="font-semibold text-foreground text-sm mb-1">{boldMatch[1]}</h4>
            {boldMatch[2]?.trim() && <p className="text-sm text-muted-foreground leading-relaxed">{boldMatch[2].trim()}</p>}
          </div>
        );
      }
      if (!line.trim()) return <div key={i} className="h-1" />;
      return <p key={i} className="text-sm text-muted-foreground leading-relaxed">{line}</p>;
    });
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Property Proposal — {leadName}
          </DialogTitle>
          <DialogDescription>
            AI-personalized proposal tailored to this prospect's budget, preferences, and timeline.
          </DialogDescription>
        </DialogHeader>

        {generateProposal.isPending ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <Sparkles className="w-8 h-8 animate-pulse text-primary" />
            <p className="text-sm text-muted-foreground">Crafting a bespoke proposal…</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-1 pr-1">
            {renderProposal(proposal)}
          </div>
        )}

        {!generateProposal.isPending && proposal && (
          <div className="flex justify-between items-center pt-4 border-t border-border mt-4">
            <p className="text-xs text-muted-foreground">Review before sharing with the prospect</p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleClose}>Close</Button>
              <Button size="sm" onClick={handleCopy}>
                {copied ? <><Check className="w-4 h-4 mr-1.5" />Copied!</> : <><Copy className="w-4 h-4 mr-1.5" />Copy Proposal</>}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

interface EditFormState {
  name: string; email: string; phone: string; nationality: string;
  budgetRange: string; unitType: string; timeframe: string;
}

function EditProspectModal({ lead, open, onClose, onSave }: { lead: Lead; open: boolean; onClose: () => void; onSave: (data: EditFormState) => void }) {
  const updateLead = useUpdateLead();
  const [form, setForm] = useState<EditFormState>({
    name: lead.name, email: lead.email, phone: lead.phone, nationality: lead.nationality,
    budgetRange: lead.budgetRange, unitType: lead.unitType, timeframe: lead.timeframe,
  });

  useEffect(() => {
    if (open) setForm({ name: lead.name, email: lead.email, phone: lead.phone, nationality: lead.nationality, budgetRange: lead.budgetRange, unitType: lead.unitType, timeframe: lead.timeframe });
  }, [open, lead]);

  function handleSubmit(e: React.FormEvent) { e.preventDefault(); onSave(form); }

  function field(id: keyof EditFormState, label: string, placeholder?: string) {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={id} className="text-sm font-medium">{label}</Label>
        <Input id={id} value={form[id]} onChange={e => setForm(prev => ({ ...prev, [id]: e.target.value }))} placeholder={placeholder} className="text-sm" disabled={updateLead.isPending} />
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2"><Pencil className="w-4 h-4 text-primary" />Edit Prospect</DialogTitle>
          <DialogDescription>Update contact information and preferences.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">{field("name", "Full Name")}{field("nationality", "Nationality")}</div>
          <div className="grid grid-cols-2 gap-4">{field("email", "Email")}{field("phone", "Phone")}</div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Unit Preference</Label>
            <Select value={form.unitType} onValueChange={v => setForm(p => ({ ...p, unitType: v }))} disabled={updateLead.isPending}>
              <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(UNIT_TYPE_LABELS).map(([k, v]) => <SelectItem key={k} value={k} className="text-sm">{v}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Budget Range</Label>
            <Select value={form.budgetRange} onValueChange={v => setForm(p => ({ ...p, budgetRange: v }))} disabled={updateLead.isPending}>
              <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(BUDGET_LABELS).map(([k, v]) => <SelectItem key={k} value={k} className="text-sm">{v}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Purchase Timeline</Label>
            <Select value={form.timeframe} onValueChange={v => setForm(p => ({ ...p, timeframe: v }))} disabled={updateLead.isPending}>
              <SelectTrigger className="text-sm"><SelectValue /></SelectTrigger>
              <SelectContent>{Object.entries(TIMEFRAME_LABELS).map(([k, v]) => <SelectItem key={k} value={k} className="text-sm">{v}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={updateLead.isPending}>Cancel</Button>
            <Button type="submit" disabled={updateLead.isPending}>
              {updateLead.isPending ? <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" />Saving…</> : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteConfirmModal({ leadName, open, onClose, onConfirm, isPending }: { leadName: string; open: boolean; onClose: () => void; onConfirm: () => void; isPending: boolean }) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && !isPending && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl flex items-center gap-2 text-destructive"><AlertTriangle className="w-5 h-5" />Remove Prospect</DialogTitle>
          <DialogDescription className="pt-1">
            This will permanently delete <span className="font-semibold text-foreground">{leadName}</span> and all associated data. Any linked unit will be returned to available inventory.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={isPending}>
            {isPending ? <><Loader2 className="w-4 h-4 mr-1.5 animate-spin" />Removing…</> : <><Trash2 className="w-4 h-4 mr-1.5" />Remove Prospect</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function LeadDetail() {
  const [, params] = useRoute("/leads/:id");
  const id = Number(params?.id);
  const [, navigate] = useLocation();

  const { data: lead, isLoading } = useGetLead(id, { query: { enabled: !!id, queryKey: getGetLeadQueryKey(id) } });
  const updateLead = useUpdateLead();
  const deleteLead = useDeleteLead();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [notes, setNotes] = useState("");
  const initRef = useRef(false);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [proposalModalOpen, setProposalModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (lead && !initRef.current) {
      setNotes(lead.brokerNotes ?? "");
      initRef.current = true;
    }
  }, [lead]);

  function handleSaveNotes() {
    updateLead.mutate({ id, data: { brokerNotes: notes } }, {
      onSuccess: (updatedData) => {
        toast({ title: "Notes saved" });
        queryClient.setQueryData(getGetLeadQueryKey(id), updatedData);
      },
    });
  }

  function handleStageChange(stage: StageKey) {
    updateLead.mutate({ id, data: { stage } }, {
      onSuccess: (updatedData) => {
        toast({ title: "Stage updated" });
        queryClient.setQueryData(getGetLeadQueryKey(id), updatedData);
        queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListActivitiesQueryKey(id) });
      },
    });
  }

  function handleEditSave(data: EditFormState) {
    updateLead.mutate(
      { id, data: { name: data.name, email: data.email, phone: data.phone, nationality: data.nationality, budgetRange: data.budgetRange as Lead["budgetRange"], unitType: data.unitType as Lead["unitType"], timeframe: data.timeframe as Lead["timeframe"] } },
      {
        onSuccess: (updatedData) => {
          queryClient.setQueryData(getGetLeadQueryKey(id), updatedData);
          queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
          setEditModalOpen(false);
          toast({ title: "Prospect updated" });
        },
        onError: () => toast({ title: "Failed to update prospect", variant: "destructive" }),
      }
    );
  }

  function handleDelete() {
    deleteLead.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListLeadsQueryKey() });
        toast({ title: "Prospect removed" });
        navigate("/dashboard");
      },
      onError: () => toast({ title: "Failed to remove prospect", variant: "destructive" }),
    });
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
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

            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={() => setEmailModalOpen(true)} className="gap-2">
                <MailPlus className="w-4 h-4" /> Draft Email
              </Button>
              <Button variant="outline" size="sm" onClick={() => setProposalModalOpen(true)} className="gap-2">
                <Sparkles className="w-4 h-4" /> Proposal
              </Button>
              <Button variant="outline" size="sm" onClick={() => setEditModalOpen(true)} className="gap-2">
                <Pencil className="w-4 h-4" /> Edit
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDeleteModalOpen(true)} className="gap-2 text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/30 hover:border-destructive/50">
                <Trash2 className="w-4 h-4" /> Remove
              </Button>
              <Select value={lead.stage ?? "new"} onValueChange={handleStageChange}>
                <SelectTrigger className="w-40 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STAGE_ORDER.map(s => <SelectItem key={s} value={s} className="text-sm">{STAGE_LABELS[s]}</SelectItem>)}
                </SelectContent>
              </Select>
              <Badge variant="outline" className={`text-sm px-3 py-1 uppercase tracking-widest
                ${lead.score === "hot" ? "bg-red-500/10 text-red-500 border-red-500/20" : ""}
                ${lead.score === "warm" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" : ""}
                ${lead.score === "cold" ? "bg-slate-500/10 text-slate-500 border-slate-500/20" : ""}
              `}>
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

            <ActivityTimeline leadId={id} />

            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-serif">Broker Notes</CardTitle>
                <Button onClick={handleSaveNotes} disabled={updateLead.isPending} size="sm">
                  {updateLead.isPending ? "Saving..." : "Save Notes"}
                </Button>
              </CardHeader>
              <CardContent>
                <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add your notes from calls, preferences, or specific requests here..." className="min-h-[120px] resize-none" />
              </CardContent>
            </Card>

            <LinkedUnitSection leadId={id} unitId={lead.unitId} />
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-lg font-serif">Interest Profile</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Building className="w-3 h-3" /> Unit Preference</div>
                  <div className="font-medium text-lg">{UNIT_TYPE_LABELS[lead.unitType]}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Banknote className="w-3 h-3" /> Budget Range</div>
                  <div className="font-medium text-lg">{BUDGET_LABELS[lead.budgetRange]}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Calendar className="w-3 h-3" /> Timeline</div>
                  <div className="font-medium text-lg">{TIMEFRAME_LABELS[lead.timeframe]}</div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <DraftEmailModal leadId={id} leadName={lead.name} open={emailModalOpen} onClose={() => setEmailModalOpen(false)} />
      <ProposalModal leadId={id} leadName={lead.name} open={proposalModalOpen} onClose={() => setProposalModalOpen(false)} />
      <EditProspectModal lead={lead} open={editModalOpen} onClose={() => setEditModalOpen(false)} onSave={handleEditSave} />
      <DeleteConfirmModal leadName={lead.name} open={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} onConfirm={handleDelete} isPending={deleteLead.isPending} />
    </DashboardLayout>
  );
}
