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
          onHistory(prev => [
            ...prev,
            { role: "assistant", content: "Sorry, I couldn't connect to the AI. Please try again." },
          ]);
        },
      }
    );
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-card border-l border-border shadow-2xl flex flex-col z-50">
      <div className="flex items-center justify-between p-4 border-b border-border bg-primary text-primary-foreground">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          <div>
            <div className="font-semibold text-sm">Aruga AI Assistant</div>
            <div className="text-xs opacity-70">Powered by live pipeline data</div>
          </div>
        </div>
        <button onClick={onClose} className="opacity-70 hover:opacity-100 transition-opacity">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {history.length === 0 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <Bot className="w-10 h-10 mx-auto text-primary/40 mb-3" />
              <p className="text-sm text-muted-foreground font-medium">Ask me anything about your pipeline</p>
              <p className="text-xs text-muted-foreground mt-1">I have full access to your leads and units</p>
            </div>
            <div className="space-y-2">
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => handleSend(q)}
                  disabled={sendMessage.isPending}
                  className="w-full text-left text-xs px-3 py-2 rounded-lg border border-border bg-muted/50 hover:bg-muted transition-colors flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <ChevronRight className="w-3 h-3 flex-shrink-0" />
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {history.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-sm"
                  : "bg-muted text-foreground rounded-tl-sm"
              }`}
            >
              {msg.role === "user" ? (
                <p className="text-sm">{msg.content}</p>
              ) : (
                <SimpleMarkdown text={msg.content} />
              )}
            </div>
          </div>
        ))}

        {sendMessage.isPending && (
          <div className="flex justify-start">
            <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Thinking…</span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="p-4 border-t border-border">
        <div className="flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your leads or pipeline…"
            className="resize-none min-h-[60px] max-h-[120px] text-sm flex-1"
            disabled={sendMessage.isPending}
          />
          <Button
            size="sm"
            onClick={() => handleSend()}
            disabled={!input.trim() || sendMessage.isPending}
            className="h-10 w-10 p-0 flex-shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">Enter to send · Shift+Enter for newline</p>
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
    <div className="flex min-h-[100dvh] bg-background">
      <aside className="w-64 border-r border-border bg-card flex flex-col flex-shrink-0">
        <div className="p-6 border-b border-border">
          <h2 className="font-serif text-2xl text-primary font-semibold tracking-wide">Aruga</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">Sales Command</p>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = location === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-3 rounded-md transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-foreground hover:bg-muted"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <button className="flex w-full items-center gap-3 px-4 py-3 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-w-0">
        <div className="flex-1 p-8 overflow-auto">
          {children}
        </div>
      </main>

      {chatOpen && (
        <>
          <div className="fixed inset-0 bg-black/20 z-40" onClick={() => setChatOpen(false)} />
          <ChatPanel
            history={chatHistory}
            onHistory={setChatHistory}
            sessionId={sessionIdRef.current}
            onClose={() => setChatOpen(false)}
          />
        </>
      )}

      <button
        onClick={() => setChatOpen(prev => !prev)}
        className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full shadow-lg transition-all ${
          chatOpen
            ? "bg-muted text-muted-foreground border border-border"
            : "bg-primary text-primary-foreground hover:bg-primary/90"
        }`}
      >
        <Bot className="w-5 h-5" />
        <span className="text-sm font-medium">{chatOpen ? "Close" : "Ask AI"}</span>
      </button>
    </div>
  );
}
