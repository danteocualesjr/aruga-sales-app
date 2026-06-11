import { Link, useLocation } from "wouter";
import { LayoutDashboard, Building2, KanbanSquare, LogOut, Bot, X, Send, Loader2, ChevronRight } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useSendChatMessage } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

function SimpleMarkdown({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1 text-sm leading-relaxed">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-1" />;
        const isBullet = trimmed.startsWith("- ") || trimmed.startsWith("• ") || trimmed.startsWith("* ");
        const content = isBullet ? trimmed.slice(2) : trimmed;
        const formatBold = (str: string) => {
          const parts = str.split(/(\*\*[^*]+\*\*)/g);
          return parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**")
              ? <strong key={j} className="font-semibold">{part.slice(2, -2)}</strong>
              : <span key={j}>{part}</span>
          );
        };
        if (isBullet) {
          return (
            <div key={i} className="flex gap-2">
              <span className="mt-1.5 w-1 h-1 rounded-full bg-current flex-shrink-0 opacity-60" />
              <span>{formatBold(content)}</span>
            </div>
          );
        }
        return <p key={i}>{formatBold(content)}</p>;
      })}
    </div>
  );
}

const QUICK_QUESTIONS = [
  "Who should I call today?",
  "Which leads can afford a villa?",
  "Summarize my hot leads",
  "Which leads are furthest along?",
];

function ChatPanel({
  history,
  onHistory,
  sessionId,
  onClose,
}: {
  history: ChatMessage[];
  onHistory: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  sessionId: string;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const sendMessage = useSendChatMessage();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, sendMessage.isPending]);

  function handleSend(text?: string) {
    const msg = (text ?? input).trim();
    if (!msg || sendMessage.isPending) return;
    setInput("");
    onHistory(prev => [...prev, { role: "user", content: msg }]);
    sendMessage.mutate(
      { data: { message: msg, sessionId } },
      {
        onSuccess: (res) => {
          onHistory(prev => [...prev, { role: "assistant", content: res.reply }]);
        },
        onError: () => {
          onHistory(prev => [...prev, { role: "assistant", content: "Sorry, I couldn't connect to the AI. Please try again." }]);
        },
      }
    );
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  }

  return (
    <div className="fixed right-0 top-0 h-full w-96 flex flex-col z-50 shadow-2xl" style={{ background: "hsl(222, 35%, 10%)", borderLeft: "1px solid hsl(222, 28%, 18%)" }}>
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "hsl(222, 28%, 18%)" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: "hsl(38, 55%, 46%)" }}>
            <Bot className="w-4 h-4" style={{ color: "hsl(222, 35%, 9%)" }} />
          </div>
          <div>
            <div className="text-sm font-medium tracking-wide" style={{ color: "hsl(40, 25%, 92%)" }}>
              Aruga AI Assistant
            </div>
            <div className="text-[10px] tracking-[0.2em] uppercase" style={{ color: "hsl(40, 15%, 50%)" }}>
              Live pipeline data
            </div>
          </div>
        </div>
        <button onClick={onClose} className="opacity-50 hover:opacity-80 transition-opacity" style={{ color: "hsl(40, 25%, 92%)" }}>
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {history.length === 0 && (
          <div className="space-y-4">
            <div className="text-center py-6">
              <div className="gold-rule w-12 mx-auto mb-4" />
              <p className="text-xs tracking-[0.2em] uppercase mb-1" style={{ color: "hsl(38, 55%, 52%)" }}>
                Ask anything
              </p>
              <p className="text-sm" style={{ color: "hsl(40, 15%, 55%)" }}>
                I have full access to your pipeline and leads.
              </p>
            </div>
            <div className="space-y-2">
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  disabled={sendMessage.isPending}
                  className="w-full text-left text-xs px-4 py-2.5 border flex items-center gap-2 transition-colors hover:opacity-80"
                  style={{
                    borderColor: "hsl(222, 28%, 20%)",
                    color: "hsl(40, 15%, 60%)",
                    background: "hsl(222, 32%, 12%)",
                  }}
                >
                  <ChevronRight className="w-3 h-3 flex-shrink-0" style={{ color: "hsl(38, 55%, 46%)" }} />
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {history.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className="max-w-[85%] px-4 py-3 text-sm"
              style={
                msg.role === "user"
                  ? { background: "hsl(38, 55%, 46%)", color: "hsl(222, 35%, 9%)" }
                  : { background: "hsl(222, 30%, 14%)", color: "hsl(40, 20%, 82%)", border: "1px solid hsl(222, 28%, 20%)" }
              }
            >
              {msg.role === "user" ? (
                <p>{msg.content}</p>
              ) : (
                <SimpleMarkdown text={msg.content} />
              )}
            </div>
          </div>
        ))}

        {sendMessage.isPending && (
          <div className="flex justify-start">
            <div className="px-4 py-3 flex items-center gap-2" style={{ background: "hsl(222, 30%, 14%)", border: "1px solid hsl(222, 28%, 20%)" }}>
              <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: "hsl(38, 55%, 46%)" }} />
              <span className="text-xs tracking-wide" style={{ color: "hsl(40, 15%, 55%)" }}>Thinking…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t" style={{ borderColor: "hsl(222, 28%, 18%)" }}>
        <div className="flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your leads or pipeline…"
            className="resize-none min-h-[52px] max-h-[120px] text-sm flex-1 border rounded-none"
            style={{
              background: "hsl(222, 32%, 12%)",
              borderColor: "hsl(222, 28%, 22%)",
              color: "hsl(40, 20%, 82%)",
            }}
            disabled={sendMessage.isPending}
          />
          <Button
            size="sm"
            onClick={() => handleSend()}
            disabled={!input.trim() || sendMessage.isPending}
            className="h-10 w-10 p-0 flex-shrink-0 rounded-none"
            style={{ background: "hsl(38, 55%, 46%)", color: "hsl(222, 35%, 9%)" }}
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-[10px] tracking-[0.15em] uppercase text-center mt-2" style={{ color: "hsl(40, 15%, 40%)" }}>
          Enter to send · Shift+Enter for newline
        </p>
      </div>
    </div>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [chatOpen, setChatOpen] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const sessionIdRef = useRef<string>(crypto.randomUUID());

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Leads" },
    { href: "/dashboard/pipeline", icon: KanbanSquare, label: "Pipeline" },
    { href: "/dashboard/units", icon: Building2, label: "Units" },
  ];

  return (
    <div className="flex min-h-[100dvh]">
      {/* ── Sidebar ── */}
      <aside
        className="w-64 flex flex-col flex-shrink-0"
        style={{
          background: "hsl(222, 38%, 7%)",
          borderRight: "1px solid hsl(222, 28%, 13%)",
        }}
      >
        {/* Brand */}
        <div className="px-8 pt-9 pb-8">
          <div
            className="text-4xl font-light tracking-tight leading-none"
            style={{ fontFamily: "var(--app-font-serif)", color: "hsl(38, 55%, 52%)" }}
          >
            Aruga
          </div>
          <div className="gold-rule w-8 mt-3 mb-2.5" />
          <div className="text-[9px] tracking-[0.35em] uppercase" style={{ color: "hsl(40, 15%, 40%)" }}>
            A Rockwell Land Development
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 space-y-0.5">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 px-4 py-3 transition-all group"
                style={
                  active
                    ? {
                        background: "hsl(38, 55%, 46%)",
                        color: "hsl(222, 38%, 7%)",
                      }
                    : {
                        color: "hsl(40, 15%, 55%)",
                      }
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm tracking-wide">{label}</span>
                {active && (
                  <div className="ml-auto w-1 h-1 rounded-full" style={{ background: "hsl(222, 38%, 7%)" }} />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-4 pb-8 pt-4" style={{ borderTop: "1px solid hsl(222, 28%, 13%)" }}>
          <button
            className="flex w-full items-center gap-3 px-4 py-3 transition-colors"
            style={{ color: "hsl(40, 15%, 40%)" }}
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm tracking-wide">Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-auto">
        {children}
      </main>

      {/* ── Chat overlay ── */}
      {chatOpen && (
        <>
          <div className="fixed inset-0 bg-black/30 z-40 backdrop-blur-[1px]" onClick={() => setChatOpen(false)} />
          <ChatPanel
            history={chatHistory}
            onHistory={setChatHistory}
            sessionId={sessionIdRef.current}
            onClose={() => setChatOpen(false)}
          />
        </>
      )}

      {/* ── AI FAB ── */}
      <button
        onClick={() => setChatOpen(prev => !prev)}
        className="fixed bottom-7 right-7 z-50 flex items-center gap-2.5 px-5 py-3 transition-all shadow-lg"
        style={
          chatOpen
            ? { background: "hsl(222, 35%, 14%)", color: "hsl(40, 15%, 55%)", border: "1px solid hsl(222, 28%, 22%)" }
            : { background: "hsl(38, 55%, 46%)", color: "hsl(222, 38%, 7%)", border: "1px solid transparent" }
        }
      >
        <Bot className="w-4 h-4" />
        <span className="text-xs tracking-[0.2em] uppercase font-medium">
          {chatOpen ? "Close" : "Ask AI"}
        </span>
      </button>
    </div>
  );
}
