import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Bot, Send, Sparkles, User } from "lucide-react";
import { sendBrewBuddyMessage } from "../../api/aiApi";
import { Button } from "../ui/Button";

const QUICK_QUESTIONS = [
  "How much caffeine is in Classic Cold Brew?",
  "Cold brew kitne din chalega fridge mein?",
  "How do I brew cold brew at home?",
];

const INITIAL_CONVERSATION = [
  {
    role: "user",
    text: "How should I serve Daily Brew Classic Cold Brew?",
  },
  {
    role: "assistant",
    text: "Pour chilled over crystal ice straight from the bottle, or top with a splash of cold oat or dairy milk. Each 200 ml bottle is steeped for 16 hours with about 150 mg of natural caffeine.",
  },
];

export function MeetBrewBuddySection() {
  const [messages, setMessages] = useState(INITIAL_CONVERSATION);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const handleAsk = async (questionText) => {
    const trimmed = (questionText ?? input).trim();
    if (!trimmed || sending) return;

    setInput("");
    setMessages((prev) => [...prev.slice(-3), { role: "user", text: trimmed }]);
    setSending(true);

    try {
      const result = await sendBrewBuddyMessage({ question: trimmed, mode: "optimized" });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            result?.answer ||
            "I'm right here to help with brewing tips, storage, caffeine, and product questions!",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Brew Buddy is currently warming up — visit our FAQ page for instant answers on brewing, storage, and caffeine.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="meet-brew-buddy"
      aria-label="Meet Brew Buddy"
      className="relative overflow-hidden bg-cream-100/80 py-20 text-espresso-900 sm:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-caramel-500/15 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Narrative Introduction */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              className="inline-flex items-center gap-2 rounded-full border border-caramel-500/40 bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-caramel-700 shadow-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
              <span>Chapter 05 · Meet Brew Buddy</span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="mt-4 font-serif text-[32px] font-bold leading-[1.1] text-espresso-900 sm:text-[44px]"
            >
              Your Personal{" "}
              <span className="italic text-caramel-600">AI Coffee Concierge.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-4 text-sm leading-relaxed text-espresso-muted sm:text-base"
            >
              Curious about steep ratios, caffeine levels, fridge shelf life, or flavor pairings?
              Ask Brew Buddy in English or Hinglish for instant, honest guidance grounded in our
              roastery playbook.
            </motion.p>

            <div className="mt-6 flex flex-wrap gap-2">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => handleAsk(q)}
                  className="rounded-full border border-beige-300 bg-white px-3.5 py-2 text-xs font-medium text-espresso-800 shadow-xs transition hover:border-caramel-500 hover:bg-cream-50 disabled:opacity-60"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/faq">
                <Button variant="primary" size="md">
                  <span>Explore Full Coffee Guide</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Floating Animated Chatbot Preview */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="overflow-hidden rounded-[24px] border border-beige-200 bg-white shadow-modal"
            >
              {/* Chat Header */}
              <div className="flex items-center justify-between bg-espresso-900 px-5 py-4 text-cream-50">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-caramel-400/50 bg-espresso-800 text-caramel-200">
                    <Bot className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-serif text-base font-bold leading-none">Brew Buddy</p>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-caramel-200/90">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>Online · English &amp; Hinglish Coffee Guide</span>
                    </p>
                  </div>
                </div>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-caramel-200">
                  Live Preview
                </span>
              </div>

              {/* Message Stream */}
              <div className="max-h-[320px] space-y-3.5 overflow-y-auto bg-cream-50/70 p-5">
                {messages.map((msg, i) => (
                  <motion.div
                    key={`${msg.role}-${i}-${msg.text.slice(0, 12)}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className={`flex items-start gap-2.5 ${
                      msg.role === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        msg.role === "user"
                          ? "bg-espresso-900 text-cream-50"
                          : "bg-caramel-200 text-espresso-950"
                      }`}
                    >
                      {msg.role === "user" ? (
                        <User className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Bot className="h-4 w-4" aria-hidden="true" />
                      )}
                    </span>
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed sm:text-sm ${
                        msg.role === "user"
                          ? "rounded-tr-sm bg-espresso-900 text-cream-50"
                          : "rounded-tl-sm border border-beige-200 bg-white text-espresso-900 shadow-xs"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                ))}

                {sending && (
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-caramel-200 text-espresso-950">
                      <Bot className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="rounded-2xl rounded-tl-sm border border-beige-200 bg-white px-4 py-3 text-xs text-espresso-muted">
                      <span className="animate-pulse">Brew Buddy is thinking...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Interactive Composer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAsk();
                }}
                className="flex items-center gap-2 border-t border-beige-200 bg-white p-3.5"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask Brew Buddy about cold brew, caffeine, or storage..."
                  aria-label="Ask Brew Buddy a coffee question"
                  className="min-h-[44px] flex-1 rounded-full border border-beige-300 bg-cream-50/50 px-4 text-xs text-espresso-900 placeholder:text-espresso-muted/75 focus:border-caramel-500 focus:bg-white focus:outline-none sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={sending || !input.trim()}
                  aria-label="Send question to Brew Buddy"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-espresso-900 text-caramel-200 transition hover:bg-espresso-800 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
