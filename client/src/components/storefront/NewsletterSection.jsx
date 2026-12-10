import { useState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { Button } from "../ui/Button";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus("error");
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setErrorMsg("");
    setStatus("loading");
    setTimeout(() => {
      setStatus("success");
      setEmail("");
    }, 550);
  };

  return (
    <section
      aria-label="Daily Brew newsletter signup"
      className="border-t border-beige-200 bg-cream-100/80 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-espresso-900 text-caramel-200">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
          The Morning Dispatch
        </p>

        <h2 className="mt-2 font-serif text-[28px] font-semibold leading-tight text-espresso-900 sm:text-[36px]">
          Fresh Roast Drops &amp; Brewing Notes
        </h2>

        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-espresso-muted sm:text-base">
          Receive early access to seasonal single-estate micro-lots, cold brew recipes,
          and subscriber-only offers. Zero spam — just coffee worth waking up for.
        </p>

        {status === "success" ? (
          <div
            role="status"
            className="mx-auto mt-7 inline-flex items-center gap-2.5 rounded-full border border-status-success/30 bg-status-successBg px-5 py-3 text-sm font-medium text-status-success"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Welcome to the ritual! Check your inbox for our 1:8 cold brew guide.</span>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mx-auto mt-7 flex max-w-lg flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              placeholder="you@example.com"
              className="min-h-[48px] flex-1 rounded-full border border-beige-300 bg-white px-5 text-sm text-espresso-900 placeholder:text-espresso-muted/70 focus:border-caramel-500 focus:outline-none focus:ring-2 focus:ring-caramel-500/30"
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={status === "loading"}
              className="w-full sm:w-auto"
            >
              <span>Join the Club</span>
            </Button>
          </form>
        )}

        {status === "error" && errorMsg && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-status-danger">
            {errorMsg}
          </p>
        )}
      </div>
    </section>
  );
}
