import { Link, useLocation } from "wouter";
import { LayoutDashboard, Building2, LogOut } from "lucide-react";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-[100dvh] bg-background">
      <aside className="w-64 border-r border-border bg-card flex flex-col">
        <div className="p-6 border-b border-border">
          <h2 className="font-serif text-2xl text-primary font-semibold tracking-wide">Aruga</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Sales Command</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${location === "/dashboard" ? "bg-primary text-primary-foreground font-medium" : "text-foreground hover:bg-muted"}`}>
            <LayoutDashboard className="w-5 h-5" />
            <span>Leads</span>
          </Link>
          <Link href="/dashboard/units" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${location === "/dashboard/units" ? "bg-primary text-primary-foreground font-medium" : "text-foreground hover:bg-muted"}`}>
            <Building2 className="w-5 h-5" />
            <span>Units</span>
          </Link>
        </nav>
        <div className="p-4 border-t border-border">
          <button className="flex w-full items-center gap-3 px-4 py-3 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col">
        <div className="flex-1 p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
