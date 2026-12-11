import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Pause, Play, Snowflake } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { CinematicVideo } from "../ui/CinematicVideo";

const POUR_RITUAL_STEPS = [
  {
    step: "01",
    label: "1:8 Coarse Steep",
    detail: "Coarse-ground Arabica steeped slowly in chilled water for 12–16 hours.",
  },
  {
    step: "02",
    label: "Double-Filtered Pour",
    detail: "Strained twice for crystal clarity and a velvety, zero-grit finish over ice.",
  },
  {
    step: "03",
    label: "Served Chilled (2–6°C)",
    detail: "Enjoy black over crystal ice, or swirl with cold oat or dairy milk.",
  },
];

export function ThePerfectPourSection() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      id="perfect-pour"
      aria-label="The Perfect Pour"
      className="relative isolate overflow-hidden bg-espresso-950 py-20 text-cream-50 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              className="text-xs font-semibold uppercase tracking-[0.24em] text-caramel-300"
            >
              Chapter 04 · The Perfect Pour
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="mt-3 font-serif text-[32px] font-bold leading-[1.08] text-cream-50 sm:text-[48px]"
            >
              Dark Velvet,{" "}
              <span className="italic text-caramel-200">Meets Crystal Ice.</span>
            </motion.h2>
          </div>

          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="inline-flex min-h-[40px] w-fit items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-cream-100 transition hover:border-caramel-400 hover:text-caramel-200"
          >
            {paused ? (
              <>
                <Play className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
                <span>Play Film</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
                <span>Pause Film</span>
              </>
            )}
          </button>
        </div>

        {/* Large Widescreen Cinematic Pour Video Frame */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-10 overflow-hidden rounded-[24px] border border-white/15 bg-espresso-900 shadow-modal"
        >
          <div className="relative aspect-[16/10] w-full sm:aspect-[21/10]">
            <CinematicVideo
              src="/videos/cold-brew-pour.mp4"
              mobileSrc="/videos/cold-brew-pour-mobile.mp4"
              poster={COFFEE_IMAGES.brewingExperience}
              alt="Cinematic pour of Daily Brew cold brew coffee into a clear glass"
              paused={paused}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-espresso-950/90 via-espresso-950/20 to-transparent"
            />

            {/* Floating Tasting Note Badge */}
            <div className="absolute left-5 top-5 hidden items-center gap-2 rounded-full border border-white/20 bg-espresso-950/65 px-3.5 py-1.5 text-[11px] font-medium text-cream-100 backdrop-blur-md sm:inline-flex">
              <Snowflake className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
              <span>Keep Refrigerated 2–6°C · Best Within 7 Days Opened</span>
            </div>

            {/* Bottom Caption Strip over Film */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5">
                {POUR_RITUAL_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl border border-white/15 bg-espresso-950/70 p-4 backdrop-blur-md"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-caramel-300">
                        STEP {item.step}
                      </span>
                      <Clock className="h-3.5 w-3.5 text-caramel-400/80" aria-hidden="true" />
                    </div>
                    <h3 className="mt-1.5 font-serif text-base font-semibold text-cream-50">
                      {item.label}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-cream-100/75">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
