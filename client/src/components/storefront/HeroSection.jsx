import { motion } from "framer-motion";
import { ArrowDown, ArrowRight, Droplets, Flame, Sparkles } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { Button } from "../ui/Button";

const TRUST_PILLS = [
  { icon: Sparkles, label: "100% Chikmagalur Arabica" },
  { icon: Droplets, label: "16-Hour Cold Extracted" },
  { icon: Flame, label: "Zero Added Sugar" },
];

export function HeroSection() {
  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      aria-label="Daily Brew signature hero"
      className="relative isolate flex min-h-[86svh] w-full items-center overflow-hidden bg-espresso-950 text-cream-50 lg:min-h-[90svh]"
    >
      <img
        src={COFFEE_IMAGES.heroColdBrew}
        alt="Chilled glass of Daily Brew cold brew coffee with ice and roasted Arabica coffee beans"
        fetchpriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center scale-[1.02]"
      />
      <div className="hero-espresso-overlay absolute inset-0 -z-10" aria-hidden="true" />

      <motion.div
        aria-hidden="true"
        animate={{ y: [0, -14, 0], opacity: [0.22, 0.36, 0.22] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute right-[12%] top-[18%] -z-10 h-64 w-64 rounded-full bg-caramel-500/20 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ y: [0, 12, 0], opacity: [0.14, 0.24, 0.14] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-[8%] bottom-[16%] -z-10 h-56 w-56 rounded-full bg-caramel-600/20 blur-3xl"
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-caramel-200/30 bg-espresso-900/70 px-3.5 py-1.5 backdrop-blur-sm"
          >
            <span className="h-2 w-2 rounded-full bg-caramel-500" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-caramel-200">
              Small-Batch Cold Brew &amp; Specialty Roastery
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-serif text-[38px] font-bold leading-[1.06] tracking-[-0.02em] text-cream-50 sm:text-[54px] lg:text-[64px]"
          >
            YOUR DAILY RITUAL,{" "}
            <span className="italic text-caramel-200">BREWED BETTER.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl text-base leading-relaxed text-cream-100/85 sm:text-lg"
          >
            Steeped cold for 16 hours using single-estate Chikmagalur Arabica beans.
            Naturally velvety, low-acid, and bottled fresh so every morning pours like
            your favorite specialty café.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <Button
              variant="caramel"
              size="lg"
              onClick={() => scrollToSection("featured-products")}
              className="w-full sm:w-auto"
            >
              <span>Explore Coffee</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              variant="outlineLight"
              size="lg"
              onClick={() => scrollToSection("brand-story")}
              className="w-full sm:w-auto"
            >
              <span>Discover Our Story</span>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.36 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-xs sm:text-[13px] text-cream-100/85"
          >
            {TRUST_PILLS.map(({ icon: Icon, label }) => (
              <div key={label} className="inline-flex items-center gap-2">
                <Icon className="h-4 w-4 text-caramel-500" aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollToSection("featured-products")}
        aria-label="Scroll to featured coffees"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-espresso-950/60 px-4 py-2 text-xs font-medium tracking-wider text-cream-100/85 backdrop-blur-sm transition hover:border-caramel-500 hover:text-caramel-200 sm:inline-flex"
      >
        <span>Scroll to explore</span>
        <ArrowDown className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
      </motion.button>
    </section>
  );
}
