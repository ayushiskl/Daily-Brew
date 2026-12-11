import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Check, Copy, Sparkles, Star } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { useActiveOffer } from "../../hooks/useActiveOffer";
import { formatOfferDate } from "../../utils/offerDateUtils";
import { Button } from "../ui/Button";

export function YourDailyRitualSection() {
  const { offer: activeOffer } = useActiveOffer();
  const [copied, setCopied] = useState(false);

  const code = activeOffer?.promoCode || activeOffer?.code;

  const handleCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="daily-ritual"
      aria-label="Your Daily Ritual"
      className="relative isolate overflow-hidden bg-espresso-950 py-24 text-cream-50 sm:py-32"
    >
      {/* Subtle Background Roastery Texture */}
      <img
        src={COFFEE_IMAGES.heroColdBrew}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover opacity-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-espresso-950 via-espresso-950/80 to-espresso-900"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-caramel-500/20 blur-3xl"
      />

      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          className="inline-flex items-center gap-1.5 rounded-full border border-caramel-400/35 bg-white/5 px-4 py-1.5 text-xs font-medium text-caramel-200 backdrop-blur-sm"
        >
          <Star className="h-3.5 w-3.5 fill-caramel-400 text-caramel-400" aria-hidden="true" />
          <span>Rated 4.9 / 5 by Indian Specialty Coffee Drinkers</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="mt-6 font-serif text-[36px] font-bold leading-[1.06] text-cream-50 sm:text-[54px]"
        >
          Your Daily Ritual,{" "}
          <span className="italic text-caramel-200">Elevated.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream-100/80 sm:text-base"
        >
          Start with our signature Classic Cold Brew 6-pack or explore single-estate Chikmagalur
          beans — delivered chilled to your doorstep in 1–2 business days.
        </motion.p>

        {/* Active Offer Pill if Currently Live */}
        {activeOffer && code && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.22 }}
            className="mx-auto mt-7 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-caramel-400/35 bg-espresso-900/80 px-5 py-3 backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-caramel-200">
              <Sparkles className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
              <span>{activeOffer.title}</span>
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-caramel-300/60 bg-espresso-950 px-3 py-1 font-mono text-xs font-bold tracking-wider text-caramel-200 transition hover:border-caramel-400"
            >
              <span>{code}</span>
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
            <span className="font-mono text-[11px] text-cream-100/65">
              Valid till {formatOfferDate(activeOffer.endDate)}
            </span>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.26 }}
          className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
        >
          <Link to="/products/classic-cold-brew" className="w-full sm:w-auto">
            <Button variant="caramel" size="lg" className="w-full sm:w-auto">
              <span>Shop Classic Cold Brew</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link to="/products" className="w-full sm:w-auto">
            <Button variant="outlineLight" size="lg" className="w-full sm:w-auto">
              <span>Explore Full Collection</span>
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
