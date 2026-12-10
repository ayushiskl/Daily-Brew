import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy, Sparkles } from "lucide-react";
import { useActiveOffer } from "../../hooks/useActiveOffer";
import { formatOfferDate } from "../../utils/offerDateUtils";
import { Button } from "../ui/Button";

export function PromotionalBannerSection({ offersOverride, now }) {
  const [copied, setCopied] = useState(false);
  const { offer: activeOffer } = useActiveOffer({ offersOverride, now });

  if (!activeOffer) {
    return null;
  }

  const code = activeOffer.promoCode || activeOffer.code;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="promo-offer" className="scroll-mt-20 py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.5 }}
          className="offer-banner-gradient relative overflow-hidden rounded-[22px] border border-caramel-500/30 px-6 py-10 text-cream-50 shadow-modal sm:px-12 sm:py-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-caramel-500/20 blur-3xl"
          />

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-caramel-200/30 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-caramel-200">
                <Sparkles className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
                <span>Limited-Time Roastery Offer</span>
              </div>

              <h2 className="mt-4 font-serif text-[28px] font-bold leading-tight text-cream-50 sm:text-[38px]">
                {activeOffer.title}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-cream-100/80 sm:text-base">
                {activeOffer.description}
              </p>

              <p className="mt-3 font-mono text-xs text-caramel-200/90">
                Active Window: {formatOfferDate(activeOffer.startDate)} –{" "}
                {formatOfferDate(activeOffer.endDate)}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:flex-col lg:items-stretch xl:flex-row">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-dashed border-caramel-200/60 bg-espresso-950/60 px-6 font-mono text-sm font-semibold tracking-widest text-caramel-200 transition hover:border-caramel-500 hover:bg-espresso-950"
              >
                <span>{code}</span>
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="font-sans text-xs font-medium tracking-normal text-cream-100/80">
                  {copied ? "Copied" : "Copy"}
                </span>
              </button>

              <Link to="/products/classic-cold-brew">
                <Button variant="caramel" size="lg" className="w-full sm:w-auto">
                  <span>Shop Cold Brew</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
