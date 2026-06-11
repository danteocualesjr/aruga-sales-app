import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useGetLead, useUpdateLead, getGetLeadQueryKey } from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Mail, Phone, Globe, Calendar, Banknote, Building, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { BUDGET_LABELS, TIMEFRAME_LABELS, UNIT_TYPE_LABELS } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function LeadDetail() {
  const [, params] = useRoute("/leads/:id");
  const id = Number(params?.id);
  
  const { data: lead, isLoading } = useGetLead(id, { query: { enabled: !!id, queryKey: getGetLeadQueryKey(id) } });
  const updateLead = useUpdateLead();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [notes, setNotes] = useState("");
  const initRef = useRef(false);

  useEffect(() => {
    if (lead && !initRef.current) {
      setNotes(lead.brokerNotes || "");
      initRef.current = true;
    }
  }, [lead]);

  const handleSaveNotes = () => {
    updateLead.mutate({ id, data: { brokerNotes: notes } }, {
      onSuccess: (updatedData) => {
        toast({ title: "Notes saved successfully" });
        queryClient.setQueryData(getGetLeadQueryKey(id), updatedData);
      }
    });
  };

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
          
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-serif text-4xl font-semibold tracking-tight">{lead.name}</h1>
              <div className="flex items-center gap-4 mt-3 text-muted-foreground">
                <span className="flex items-center gap-1.5 text-sm"><Mail className="w-4 h-4" /> {lead.email}</span>
                <span className="flex items-center gap-1.5 text-sm"><Phone className="w-4 h-4" /> {lead.phone}</span>
                <span className="flex items-center gap-1.5 text-sm"><Globe className="w-4 h-4" /> {lead.nationality}</span>
              </div>
            </div>
            <Badge 
              variant="outline" 
              className={`text-sm px-3 py-1 uppercase tracking-widest
                ${lead.score === 'hot' ? 'bg-red-500/10 text-red-500 border-red-500/20' : ''}
                ${lead.score === 'warm' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : ''}
                ${lead.score === 'cold' ? 'bg-slate-500/10 text-slate-500 border-slate-500/20' : ''}
              `}
            >
              {lead.score} Lead
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-serif text-primary">AI Prospect Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground leading-relaxed">{lead.aiSummary || "No summary available."}</p>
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
                  className="min-h-[200px] resize-none"
                />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg font-serif">Interest Profile</CardTitle>
              </CardHeader>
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
    </DashboardLayout>
  );
}
