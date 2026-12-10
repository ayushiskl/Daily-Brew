import { useState } from "react";
import { Check, Copy, Sparkles, X } from "lucide-react";
import { useActiveOffer } from "../../hooks/useActiveOffer";
import { formatOfferDate } from "../../utils/offerDateUtils";

/**
 * Reusable, config-driven OfferBanner for Part A.
 * Displays ONLY when an offer is active and within its configured
 * startDate..endDate window (timezone-safe). Automatically returns null outside.
 */
export function OfferBanner({ offers, now, variant = "bar", dismissible = true }) {
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  const { offer: activeOffer } = useActiveOffer({
    offersOverride: offers,
    now,
  });

  if (!activeOffer || dismissed) {
    return null;
  }

  const code = activeOffer.promoCode || activeOffer.code;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Graceful fallback in non-clipboard environments
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (variant === "inline") {
    return (
      <div
        role="region"
        aria-label="Active promotional offer"
        data-testid="offer-banner-inline"
        className="flex flex-wrap items-center justify-between gap-3 rounded-panel border border-caramel-500/40 bg-cream-100/90 px-4 py-3 text-espresso-900"
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-caramel-600" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-espresso-900">{activeOffer.title}</p>
            <p className="mt-0.5 text-xs text-espresso-muted">
              Valid till {formatOfferDate(activeOffer.endDate)}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-dashed border-caramel-600 bg-white px-3 py-1 font-mono text-xs font-semibold tracking-wider text-espresso-900 transition hover:bg-caramel-200/40"
          aria-label={`Copy promo code ${code}`}
        >
          <span>{code}</span>
          {copied ? (
            <Check className="h-3.5 w-3.5 text-status-success" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-caramel-600" aria-hidden="true" />
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Promotional offer"
      data-testid="offer-banner"
      className="offer-banner-gradient relative z-50 border-b border-caramel-500/25 px-4 py-2.5 text-cream-50"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pr-7 text-center text-xs sm:text-[13px]">
        <span className="inline-flex items-center gap-1.5 font-medium tracking-wide text-cream-50">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-caramel-500" aria-hidden="true" />
          <span>{activeOffer.title}</span>
        </span>

        {code && (
          <button
            type="button"
            onClick={handleCopyCode}
            className="inline-flex items-center gap-1.5 rounded-full bg-caramel-200 px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wider text-espresso-950 transition hover:bg-cream-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
            aria-label={`Copy promo code ${code}`}
          >
            <span>{code}</span>
            {copied ? (
              <Check className="h-3 w-3 text-status-success" aria-hidden="true" />
            ) : (
              <Copy className="h-3 w-3 opacity-75" aria-hidden="true" />
            )}
          </button>
        )}

        {copied && (
          <span className="text-[11px] font-medium text-caramel-200" aria-live="polite">
            Copied!
          </span>
        )}

        <span className="hidden text-cream-100/70 md:inline">
          · Valid till {formatOfferDate(activeOffer.endDate)}
        </span>
      </div>

      {dismissible && (
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss offer banner"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-cream-100/70 transition hover:bg-white/10 hover:text-cream-50"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
