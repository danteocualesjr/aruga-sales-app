import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useListUnits, useUpdateUnit, getListUnitsQueryKey } from "@workspace/api-client-react";
import { UNIT_TYPE_LABELS, STATUS_LABELS } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, ChevronDown } from "lucide-react";
import { UnitStatus } from "@workspace/api-client-react";

export default function UnitsBoard() {
  const { data: units, isLoading } = useListUnits();
  const updateUnit = useUpdateUnit();
  const queryClient = useQueryClient();

  const handleStatusChange = (id: number, status: UnitStatus) => {
    updateUnit.mutate({ id, data: { status } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUnitsQueryKey() });
      }
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'reserved': return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
      case 'sold': return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
      default: return '';
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      </DashboardLayout>
    );
  }

  // Group units by type
  const groupedUnits = units?.reduce((acc, unit) => {
    if (!acc[unit.unitType]) acc[unit.unitType] = [];
    acc[unit.unitType].push(unit);
    return acc;
  }, {} as Record<string, typeof units>) || {};

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Units Board</h1>
          <p className="text-muted-foreground mt-2">Real-time availability of Aruga properties.</p>
        </div>

        <div className="grid grid-cols-1 gap-12">
          {Object.entries(UNIT_TYPE_LABELS).map(([typeKey, typeLabel]) => {
            const typeUnits = groupedUnits[typeKey] || [];
            if (typeUnits.length === 0) return null;

            return (
              <div key={typeKey} className="space-y-4">
                <h2 className="font-serif text-2xl border-b border-border pb-2">{typeLabel}s</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {typeUnits.map(unit => (
                    <Card key={unit.id} className="overflow-hidden border-border/50">
                      <CardContent className="p-0">
                        <div className="p-4 border-b border-border/50 bg-muted/20 flex justify-between items-start">
                          <div>
                            <div className="font-medium text-lg">{unit.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {unit.building} • Floor {unit.floor}
                            </div>
                          </div>
                        </div>
                        <div className="p-4 bg-card flex justify-between items-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="focus:outline-none flex items-center gap-1 text-sm font-medium">
                              <Badge variant="outline" className={`${getStatusColor(unit.status)} px-3 py-1 cursor-pointer flex items-center gap-1`}>
                                {STATUS_LABELS[unit.status]} <ChevronDown className="w-3 h-3 ml-1" />
                              </Badge>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              {Object.entries(STATUS_LABELS).map(([statusKey, statusLabel]) => (
                                <DropdownMenuItem 
                                  key={statusKey} 
                                  onClick={() => handleStatusChange(unit.id, statusKey as UnitStatus)}
                                  disabled={unit.status === statusKey || updateUnit.isPending}
                                >
                                  {statusLabel}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
