import { ArrowRight, LayoutDashboard, Clock, Sparkles, Search, Mail, BarChart2 } from "lucide-react";

const APP_URL = typeof window !== "undefined" ? window.location.origin : "";

export default function Overview() {
  return (
    <div className="min-h-[100dvh] bg-[#0e0c09] text-white">
      {/* Hero */}
      <div className="max-w-4xl mx-auto px-8 pt-20 pb-16">
        <div className="flex items-center gap-3 mb-10">
          <span className="block w-6 h-px bg-[#C9A84C]" />
          <span className="text-[#C9A84C] text-xs tracking-[0.25em] uppercase font-medium">Rockwell</span>
        </div>

        <h1 className="font-serif text-5xl md:text-6xl font-semibold tracking-tight text-white leading-tight mb-4">
          Aruga Sales Hub
        </h1>
        <p className="text-white/50 text-lg font-light leading-relaxed max-w-xl mb-10">
          A purpose-built sales tool for the Aruga Resort &amp; Residences team —
          designed to move high-intent prospects from first contact to signed offer.
        </p>

        <a
          href="/dashboard"
          className="inline-flex items-center gap-2 bg-[#C9A84C] hover:bg-[#b8963e] text-[#0e0c09] font-medium text-sm tracking-[0.15em] uppercase px-7 py-3.5 transition-colors"
        >
          Open the App <ArrowRight className="w-4 h-4" />
        </a>
      </div>

      <div className="w-full h-px bg-white/8" />

      {/* Features */}
      <div className="max-w-4xl mx-auto px-8 py-16 grid md:grid-cols-3 gap-10">
        <Feature
          icon={<LayoutDashboard className="w-5 h-5" />}
          title="Lead Command Center"
          description="Every prospect in one view. Filter by score, stage, unit type, or budget. Sortable table with AI-generated summaries so you know who to call first."
        />
        <Feature
          icon={<Clock className="w-5 h-5" />}
          title="Activity Timeline"
          description="Log every call, email, and site visit against a lead. Stage changes are tracked automatically — so your pipeline always reflects what actually happened."
        />
        <Feature
          icon={<Sparkles className="w-5 h-5" />}
          title="AI Proposal Generator"
          description="One click produces a bespoke 5-section property proposal tailored to the prospect's nationality, budget, and timeline. Ready to copy and send."
        />
        <Feature
          icon={<Mail className="w-5 h-5" />}
          title="AI Email Drafting"
          description="Generate a personalized follow-up email for any lead in seconds. Tone-matched to Aruga's brand — warm, exclusive, never pushy."
        />
        <Feature
          icon={<Search className="w-5 h-5" />}
          title="AI Broker Assistant"
          description="Ask questions about your pipeline in plain language. 'Who are my hottest leads this week?' or 'Which units are still available?' — answered instantly."
        />
        <Feature
          icon={<BarChart2 className="w-5 h-5" />}
          title="Pipeline Analytics"
          description="Live charts for pipeline by stage, lead score mix, and unit inventory status. No setup, no exports — always current."
        />
      </div>

      <div className="w-full h-px bg-white/8" />

      {/* Two audiences */}
      <div className="max-w-4xl mx-auto px-8 py-16 grid md:grid-cols-2 gap-12">
        <div>
          <p className="text-[#C9A84C] text-xs tracking-[0.25em] uppercase font-medium mb-4">For Prospects</p>
          <h2 className="font-serif text-2xl font-semibold mb-3">A Branded Inquiry Form</h2>
          <p className="text-white/50 text-sm leading-relaxed mb-5">
            Prospects register interest at <span className="text-white/70">/</span> — a clean, luxury-branded page that captures name, contact, nationality, unit preference, budget, and timeline. Each submission lands directly in the pipeline.
          </p>
          <a href="/" className="text-[#C9A84C] text-sm hover:underline underline-offset-4 flex items-center gap-1.5">
            View the form <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
        <div>
          <p className="text-[#C9A84C] text-xs tracking-[0.25em] uppercase font-medium mb-4">For the Sales Team</p>
          <h2 className="font-serif text-2xl font-semibold mb-3">A Full CRM Dashboard</h2>
          <p className="text-white/50 text-sm leading-relaxed mb-5">
            Brokers access the dashboard at <span className="text-white/70">/dashboard</span> — leads, pipeline, unit inventory, and AI tools all in one place. No third-party CRM license required.
          </p>
          <a href="/dashboard" className="text-[#C9A84C] text-sm hover:underline underline-offset-4 flex items-center gap-1.5">
            Open the dashboard <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      <div className="w-full h-px bg-white/8" />

      {/* Footer CTA */}
      <div className="max-w-4xl mx-auto px-8 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-serif text-2xl font-semibold mb-1">Ready to explore?</p>
          <p className="text-white/40 text-sm">The full app is live and ready to use.</p>
        </div>
        <a
          href="/dashboard"
          className="inline-flex items-center gap-2 border border-[#C9A84C]/40 hover:border-[#C9A84C] text-[#C9A84C] text-sm tracking-[0.15em] uppercase px-6 py-3 transition-colors"
        >
          Open the App <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}

function Feature({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="space-y-3">
      <div className="text-[#C9A84C]">{icon}</div>
      <h3 className="font-serif text-lg font-semibold">{title}</h3>
      <p className="text-white/45 text-sm leading-relaxed">{description}</p>
    </div>
  );
}
