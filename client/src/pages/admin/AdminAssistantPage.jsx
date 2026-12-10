import { useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Bot,
  Clock,
  Cpu,
  Send,
  ShieldAlert,
  Sparkles,
  User,
  ZapOff,
} from "lucide-react";
import { fetchKnowledgeBase, sendBrewBuddyMessage } from "../../api/aiApi";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { Button } from "../../components/ui/Button";

const SAMPLE_PROMPTS = [
  "Where is my order DB10231?",
  "cold brew kitne din chalega fridge mein?",
  "How do I make cold brew at home?",
  "Is it okay to drink cold brew during pregnancy?",
  "Who won the IPL last year?",
  "Do you have a physical café in Goa?",
];

export function AdminAssistantPage() {
  const [mode, setMode] = useState("optimized");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([]);
  const [selectedTurnIdx, setSelectedTurnIdx] = useState(null);
  const [kbMap, setKbMap] = useState({});
  const [globalError, setGlobalError] = useState("");

  useEffect(() => {
    fetchKnowledgeBase()
      .then((data) => {
        const map = {};
        for (const entry of data?.entries || []) {
          map[entry.id] = entry;
        }
        setKbMap(map);
      })
      .catch(() => {
        // KB snippets optional if AI service is down
      });
  }, []);

  const handleSend = async (overrideText) => {
    const question = (overrideText ?? input).trim();
    if (!question || sending) return;

    setGlobalError("");
    setInput("");
    setSending(true);

    const turnId = `${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
    const pendingTurn = {
      id: turnId,
      question,
      mode,
      pending: true,
      response: null,
      error: null,
      timestamp: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => {
      const next = [...prev, pendingTurn];
      setSelectedTurnIdx(next.length - 1);
      return next;
    });

    try {
      const result = await sendBrewBuddyMessage({ question, mode });
      setMessages((prev) =>
        prev.map((m) =>
          m.id === turnId
            ? {
                ...m,
                pending: false,
                response: result,
                error:
                  result.provider_status !== "ok" &&
                  result.provider_status !== "skipped_llm"
                    ? result.error || `Provider status: ${result.provider_status}`
                    : null,
              }
            : m
        )
      );
    } catch (err) {
      const errMsg =
        err.message || "Failed to reach Express -> Python FastAPI Brew Buddy service.";
      setGlobalError(errMsg);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === turnId ? { ...m, pending: false, error: errMsg } : m
        )
      );
    } finally {
      setSending(false);
    }
  };

  const inspectedTurn =
    selectedTurnIdx !== null ? messages[selectedTurnIdx] : messages[messages.length - 1];
  const inspected = inspectedTurn?.response;

  return (
    <AdminLayout
      title="Brew Buddy AI Assistant"
      subtitle="Browser → Express API (/api/ai/chat) → Python FastAPI AI Microservice"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-panel border border-beige-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-espresso-muted">
            Pipeline Mode:
          </span>
          <button
            type="button"
            onClick={() => setMode("optimized")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === "optimized"
                ? "bg-espresso-900 text-cream-50"
                : "border border-beige-300 bg-cream-50 text-espresso-800 hover:border-caramel-500"
            }`}
          >
            Optimized Brew Buddy (BM25 + Rules)
          </button>
          <button
            type="button"
            onClick={() => setMode("baseline")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              mode === "baseline"
                ? "bg-espresso-900 text-cream-50"
                : "border border-beige-300 bg-cream-50 text-espresso-800 hover:border-caramel-500"
            }`}
          >
            Preserved Baseline (Whole KB)
          </button>
        </div>

        <span className="font-mono text-[11px] text-espresso-muted">
          Proxy: Node Express → FastAPI (no keys exposed in client)
        </span>
      </div>

      {globalError && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-panel border border-status-danger/30 bg-status-dangerBg px-4 py-3 text-xs text-status-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{globalError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Chat History & Composer */}
        <section className="flex flex-col overflow-hidden rounded-panel border border-beige-200 bg-white shadow-sm lg:col-span-7">
          {/* Quick Test Prompts */}
          <div className="border-b border-beige-200 bg-cream-50/80 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
              Quick Test Queries
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend(prompt)}
                  className="rounded-full border border-beige-300 bg-white px-2.5 py-1 text-[11px] text-espresso-800 transition hover:border-caramel-500 hover:bg-cream-100 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Session Thread */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5 min-h-[380px] max-h-[540px]">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-espresso-900 text-caramel-200">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 font-serif text-lg font-semibold text-espresso-900">
                  Start a Brew Buddy Session
                </h2>
                <p className="mt-1 max-w-sm text-xs text-espresso-muted">
                  Ask an English or Hinglish coffee question, test medical safety, or try an
                  order-status query like <code className="font-mono">Where is my order DB10231?</code> to
                  see deterministic zero-LLM handling.
                </p>
              </div>
            ) : (
              messages.map((turn, idx) => {
                const resp = turn.response;
                const isSelected = inspectedTurn?.id === turn.id;

                return (
                  <div
                    key={turn.id}
                    onClick={() => setSelectedTurnIdx(idx)}
                    className={`cursor-pointer space-y-2.5 rounded-xl border p-3.5 transition ${
                      isSelected
                        ? "border-caramel-500 bg-cream-50/70"
                        : "border-beige-200/80 hover:border-beige-300"
                    }`}
                  >
                    {/* Customer message */}
                    <div className="flex items-start justify-end gap-2.5">
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-espresso-900 px-3.5 py-2.5 text-sm text-cream-50">
                        <p>{turn.question}</p>
                        <p className="mt-1 text-right font-mono text-[10px] text-caramel-200/80">
                          {turn.mode} · {turn.timestamp}
                        </p>
                      </div>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream-100 text-espresso-800">
                        <User className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    {/* Brew Buddy response */}
                    <div className="flex items-start gap-2.5">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-caramel-200 text-espresso-950">
                        <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>

                      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-beige-200 bg-white px-3.5 py-2.5 text-sm text-espresso-900">
                        {turn.pending ? (
                          <p className="animate-pulse text-xs text-espresso-muted">
                            Querying Brew Buddy via Express → FastAPI...
                          </p>
                        ) : turn.error && !resp?.answer ? (
                          <div className="text-xs text-status-danger">
                            <p className="font-semibold">Provider / Service Notice</p>
                            <p className="mt-0.5">{turn.error}</p>
                          </div>
                        ) : (
                          <>
                            <p className="whitespace-pre-line leading-relaxed">
                              {resp?.answer}
                            </p>

                            {/* Key transparency badges directly on message */}
                            {resp && (
                              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-beige-200/70 pt-2.5">
                                {!resp.llm_called ? (
                                  <StatusBadge tone="info" data-testid="no-llm-badge">
                                    <ZapOff className="h-3 w-3" aria-hidden="true" />
                                    No LLM Call (Deterministic Rule)
                                  </StatusBadge>
                                ) : (
                                  <StatusBadge tone="ai">
                                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                                    LLM: {resp.model}
                                  </StatusBadge>
                                )}

                                {resp.escalated && (
                                  <StatusBadge tone="danger">
                                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                                    Escalated to Support
                                  </StatusBadge>
                                )}

                                <span className="font-mono text-[11px] text-espresso-muted">
                                  {resp.latency_s}s · in:{resp.input_tokens ?? "N/A"} / out:
                                  {resp.output_tokens ?? "N/A"}
                                </span>
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-beige-200 bg-cream-50/70 p-3.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Brew Buddy (English or Hinglish)..."
              aria-label="Customer query"
              className="min-h-[44px] flex-1 rounded-[10px] border border-beige-300 bg-white px-3.5 text-sm text-espresso-900 placeholder:text-espresso-muted/70 focus:border-caramel-500 focus:outline-none focus:ring-2 focus:ring-caramel-500/25"
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={sending}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </section>

        {/* Right: Live Telemetry & KB Grounding Inspector */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-panel border border-beige-200 bg-white p-5 shadow-sm">
            <h2 className="font-serif text-lg font-semibold text-espresso-900">
              Response Telemetry Inspector
            </h2>
            <p className="mt-0.5 text-xs text-espresso-muted">
              Click any turn in the chat history to inspect routing, tokens, and KB grounding.
            </p>

            {!inspected ? (
              <p className="mt-5 rounded-xl border border-dashed border-beige-300 bg-cream-50 p-5 text-center text-xs text-espresso-muted">
                Send a message to inspect model name, token counts, latency, escalation status, and retrieved KB IDs.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {!inspected.llm_called ? (
                    <StatusBadge tone="info">
                      <ZapOff className="h-3 w-3" aria-hidden="true" />
                      Answered Without LLM Call
                    </StatusBadge>
                  ) : (
                    <StatusBadge tone="ai">
                      <Cpu className="h-3 w-3" aria-hidden="true" />
                      LLM Invoked
                    </StatusBadge>
                  )}

                  <StatusBadge tone={inspected.escalated ? "danger" : "success"}>
                    {inspected.escalated ? "Escalated: Yes" : "Escalated: No"}
                  </StatusBadge>

                  {inspected.rule_triggered && (
                    <StatusBadge tone="warning">
                      Rule: {inspected.rule_triggered}
                    </StatusBadge>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-xl border border-beige-200 bg-cream-50 p-3.5 text-xs">
                  <div>
                    <p className="text-espresso-muted">Model</p>
                    <p className="mt-0.5 font-mono font-semibold text-espresso-900 break-all">
                      {inspected.model}
                    </p>
                  </div>
                  <div>
                    <p className="text-espresso-muted">Latency</p>
                    <p className="mt-0.5 inline-flex items-center gap-1 font-mono font-semibold text-espresso-900">
                      <Clock className="h-3 w-3 text-caramel-600" />
                      {inspected.latency_s}s
                    </p>
                  </div>
                  <div>
                    <p className="text-espresso-muted">Input Tokens</p>
                    <p className="mt-0.5 font-mono font-semibold text-espresso-900">
                      {inspected.input_tokens ?? "N/A (unavailable)"}
                    </p>
                  </div>
                  <div>
                    <p className="text-espresso-muted">Output Tokens</p>
                    <p className="mt-0.5 font-mono font-semibold text-espresso-900">
                      {inspected.output_tokens ?? "N/A (unavailable)"}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-espresso-muted">Provider Status</p>
                    <p className="mt-0.5 font-mono font-semibold text-espresso-900">
                      {inspected.provider_status}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-espresso-muted">
                    <BookOpen className="h-3.5 w-3.5 text-caramel-600" />
                    Retrieved KB References ({inspected.retrieved_kb_ids?.length || 0})
                  </h3>

                  {!inspected.retrieved_kb_ids?.length ? (
                    <p className="mt-2 text-xs text-espresso-muted">
                      No KB chunks passed (handled deterministically or off-topic).
                    </p>
                  ) : (
                    <div className="mt-2 space-y-2 max-h-60 overflow-y-auto pr-1">
                      {inspected.retrieved_kb_ids.map((id) => {
                        const doc = kbMap[id];
                        return (
                          <div
                            key={id}
                            className="rounded-lg border border-beige-200 bg-cream-50/70 p-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-semibold text-espresso-900">
                                {id}
                              </span>
                              {doc?.topic && (
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-caramel-600">
                                  {doc.topic}
                                </span>
                              )}
                            </div>
                            {doc?.text && (
                              <p className="mt-1 text-espresso-muted leading-relaxed">
                                {doc.text}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </AdminLayout>
  );
}
