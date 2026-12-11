import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play, Sparkles } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";

const MOTION_CLIPS = [
  {
    id: "roasting",
    chapter: "01",
    duration: "0:12",
    title: "Small-Batch Roasting",
    caption: "Single-estate Chikmagalur Arabica roasted weekly in gentle micro-lots.",
    image: COFFEE_IMAGES.brandStoryRoastery,
    alt: "Slow cinematic view of freshly roasted Daily Brew Arabica coffee beans",
    motionKeyframes: {
      scale: [1.03, 1.13, 1.03],
      x: [-6, 8, -6],
      y: [0, -4, 0],
    },
    transitionDuration: 16,
    glowClass: "from-caramel-500/20 via-transparent to-espresso-950/90",
  },
  {
    id: "steeping",
    chapter: "02",
    duration: "0:16",
    title: "16-Hour Cold Extraction",
    caption: "Coarse grounds steeped slowly in chilled water for velvety, low-acid depth.",
    image: COFFEE_IMAGES.brewingExperience,
    alt: "Slow cinematic pan over cold brew steeping carafe and coffee grounds",
    motionKeyframes: {
      scale: [1.05, 1.14, 1.05],
      x: [0, 0, 0],
      y: [-8, 8, -8],
    },
    transitionDuration: 18,
    glowClass: "from-sky-200/10 via-transparent to-espresso-950/90",
  },
  {
    id: "pouring",
    chapter: "03",
    duration: "0:08",
    title: "Poured Over Crystal Ice",
    caption: "Bottled chilled and ready to pour smooth cocoa notes into your morning glass.",
    image: COFFEE_IMAGES.heroColdBrew,
    alt: "Slow cinematic push-in on a chilled glass of Daily Brew cold brew over ice",
    motionKeyframes: {
      scale: [1.02, 1.14, 1.02],
      x: [6, -6, 6],
      y: [4, -4, 4],
    },
    transitionDuration: 14,
    glowClass: "from-caramel-400/20 via-transparent to-espresso-950/90",
  },
];

export function CraftMotionReelSection() {
  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  const activeMotion = isPlaying && !prefersReducedMotion;

  return (
    <section
      aria-label="Daily Brew craft in motion"
      className="relative overflow-hidden bg-espresso-950 py-16 text-cream-50 sm:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full bg-caramel-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/3 h-80 w-80 rounded-full bg-caramel-600/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-caramel-200/25 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-caramel-200">
              <Sparkles className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
              <span>Craft in Motion</span>
            </div>
            <h2 className="mt-4 font-serif text-[28px] font-bold leading-tight text-cream-50 sm:text-[38px]">
              Slow Rituals, Captured Fresh
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-cream-100/75 sm:text-base">
              From small-batch roasting in Chikmagalur to our 16-hour cold steep and crisp pour
              over ice — every bottle takes its time.
            </p>
          </div>

          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-pressed={!isPlaying}
              className="inline-flex min-h-[40px] w-fit items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-cream-100 transition hover:border-caramel-500/70 hover:text-caramel-200"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
                  <span>Pause Motion</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
                  <span>Play Motion</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {MOTION_CLIPS.map((clip, idx) => (
            <motion.article
              key={clip.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="group relative overflow-hidden rounded-card border border-white/10 bg-espresso-900 shadow-modal transition-colors duration-300 hover:border-caramel-500/50"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-espresso-950">
                <motion.img
                  src={clip.image}
                  alt={clip.alt}
                  loading="lazy"
                  animate={
                    activeMotion
                      ? clip.motionKeyframes
                      : { scale: 1.03, x: 0, y: 0 }
                  }
                  transition={
                    activeMotion
                      ? {
                          duration: clip.transitionDuration,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                      : { duration: 0.4 }
                  }
                  className="h-full w-full object-cover will-change-transform"
                />

                {/* Cinematic vignette & warm light depth */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${clip.glowClass}`}
                />

                {/* Top Reel Indicator */}
                <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-espresso-950/65 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-cream-100 backdrop-blur-sm">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        activeMotion ? "animate-pulse bg-caramel-400" : "bg-cream-100/50"
                      }`}
                    />
                    <span>Reel {clip.chapter}</span>
                  </span>
                  <span className="rounded-full bg-espresso-950/65 px-2.5 py-1 font-mono text-[10px] text-caramel-200 backdrop-blur-sm">
                    {clip.duration}
                  </span>
                </div>

                {/* Bottom Caption & Progress Line */}
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="font-serif text-xl font-bold text-cream-50">
                    {clip.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-cream-100/80">
                    {clip.caption}
                  </p>

                  {/* Subtle looping playback progress track */}
                  <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                    <motion.div
                      key={`${clip.id}-${activeMotion ? "play" : "pause"}`}
                      initial={{ scaleX: 0 }}
                      animate={activeMotion ? { scaleX: [0, 1] } : { scaleX: 0.35 }}
                      transition={
                        activeMotion
                          ? {
                              duration: clip.transitionDuration,
                              repeat: Infinity,
                              ease: "linear",
                            }
                          : { duration: 0.3 }
                      }
                      style={{ transformOrigin: "left center" }}
                      className="h-full w-full bg-caramel-400"
                    />
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
