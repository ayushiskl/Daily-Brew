import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Bot,
  Droplets,
  Flame,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { CinematicVideo } from "../ui/CinematicVideo";
import { Button } from "../ui/Button";

const TRUST_PILLS = [
  { icon: Sparkles, label: "100% Chikmagalur Arabica" },
  { icon: Droplets, label: "16-Hour Cold Extracted" },
  { icon: Flame, label: "Small-Batch Roasted Weekly" },
];

const HERO_VARIANTS = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export function HeroSection() {
  const [paused, setPaused] = useState(false);

  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      aria-label="Daily Brew cinematic hero"
      className="relative isolate flex min-h-[92svh] w-full items-center overflow-hidden bg-espresso-950 text-cream-50"
    >
      {/* Full-Screen Cinematic Coffee Pouring Background Video */}
      <div className="absolute inset-0 -z-20">
        <CinematicVideo
          src="/videos/hero-pour.mp4"
          mobileSrc="/videos/hero-pour-mobile.mp4"
          poster={COFFEE_IMAGES.heroColdBrew}
          alt="Slow-motion Daily Brew coffee pouring into a glass surrounded by roasted Arabica beans"
          eager
          paused={paused}
          className="brightness-[1.14] contrast-[1.06] saturate-[1.08]"
        />
      </div>

      {/* Left-Focused Scrim: Keeps Text Crisp While Leaving the Pouring Coffee Clear & Bright */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-espresso-950/82 via-espresso-950/32 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-36 bg-gradient-to-t from-espresso-950/80 to-transparent"
      />

      {/* Warm Ambient Caramel Light Bloom */}
      <motion.div
        aria-hidden="true"
        animate={{ opacity: [0.16, 0.3, 0.16], scale: [1, 1.06, 1] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -right-24 top-1/4 -z-10 h-96 w-96 rounded-full bg-caramel-500/20 blur-3xl"
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="max-w-xl">
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={HERO_VARIANTS}
            className="inline-flex items-center gap-2 rounded-full border border-caramel-200/35 bg-espresso-950/60 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-caramel-400 animate-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-caramel-200">
              Single-Estate Indian Specialty Roastery
            </span>
          </motion.div>

          <motion.h1
            custom={0.1}
            initial="hidden"
            animate="visible"
            variants={HERO_VARIANTS}
            className="mt-6 font-serif text-[42px] font-bold leading-[1.03] tracking-[-0.025em] text-cream-50 drop-shadow-[0_4px_24px_rgba(14,8,5,0.65)] sm:text-[62px] lg:text-[74px]"
          >
            Every Cup Tells{" "}
            <span className="block italic text-caramel-200">A Story.</span>
          </motion.h1>

          <motion.p
            custom={0.22}
            initial="hidden"
            animate="visible"
            variants={HERO_VARIANTS}
            className="mt-5 font-serif text-xl italic text-cream-100/95 sm:text-2xl"
          >
            Discover the art of extraordinary coffee.
          </motion.p>

          <motion.p
            custom={0.3}
            initial="hidden"
            animate="visible"
            variants={HERO_VARIANTS}
            className="mt-3 max-w-lg text-sm leading-relaxed text-cream-100/75 sm:text-base"
          >
            Slow-steeped for 16 hours from shade-grown Chikmagalur Arabica beans — velvety,
            naturally sweet, and bottled chilled for unhurried mornings.
          </motion.p>

          <motion.div
            custom={0.38}
            initial="hidden"
            animate="visible"
            variants={HERO_VARIANTS}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <Button
              variant="caramel"
              size="lg"
              onClick={() => scrollToSection("featured-products")}
              className="w-full shadow-lg shadow-espresso-950/40 sm:w-auto"
            >
              <span>Explore Our Coffee</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>

            <Button
              variant="outlineLight"
              size="lg"
              onClick={() => scrollToSection("meet-brew-buddy")}
              className="w-full backdrop-blur-sm sm:w-auto"
            >
              <Bot className="h-4 w-4 text-caramel-300" aria-hidden="true" />
              <span>Meet Brew Buddy</span>
            </Button>
          </motion.div>

          <motion.div
            custom={0.48}
            initial="hidden"
            animate="visible"
            variants={HERO_VARIANTS}
            className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/15 pt-6 text-xs text-cream-100/85 sm:text-[13px]"
          >
            {TRUST_PILLS.map(({ icon: Icon, label }) => (
              <div key={label} className="inline-flex items-center gap-2">
                <Icon className="h-4 w-4 text-caramel-400" aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Subtle Scroll Indicator */}
      <motion.button
        type="button"
        onClick={() => scrollToSection("art-of-coffee")}
        aria-label="Scroll to The Art of Coffee"
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-espresso-950/60 px-4 py-2 text-xs font-medium tracking-wider text-cream-100/85 backdrop-blur-md transition hover:border-caramel-500 hover:text-caramel-200 sm:inline-flex"
      >
        <span>Scroll to experience</span>
        <ArrowDown className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
      </motion.button>

      {/* Quiet Ambient Video Toggle */}
      <button
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        aria-label={paused ? "Play background film" : "Pause background film"}
        className="absolute bottom-7 right-6 hidden h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-espresso-950/60 text-cream-100/80 backdrop-blur-md transition hover:border-caramel-400 hover:text-caramel-200 sm:inline-flex"
      >
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </section>
  );
}
