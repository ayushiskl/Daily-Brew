import { motion } from "framer-motion";
import { Flame, Mountain, Sparkles } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";

const ROAST_METRICS = [
  { icon: Mountain, value: "1,350 m", label: "Chikmagalur Shade-Grown Estates" },
  { icon: Flame, value: "Small-Batch", label: "Drum-Roasted Fresh Every Week" },
  { icon: Sparkles, value: "100% Arabica", label: "Zero Chicory · Zero Bitterness" },
];

export function TheArtOfCoffeeSection() {
  return (
    <section
      id="art-of-coffee"
      aria-label="The Art of Coffee"
      className="relative isolate min-h-[78svh] w-full overflow-hidden bg-espresso-950 text-cream-50 flex items-center"
    >
      {/* Crisp High-Resolution Roasted Coffee Beans Photo Background */}
      <div className="absolute inset-0 -z-20">
        <img
          src={COFFEE_IMAGES.arabicaBeans}
          alt="Close-up of freshly roasted Chikmagalur Arabica coffee beans"
          loading="lazy"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Editorial Dark Vignette for Sharp Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-espresso-950/82 via-espresso-950/60 to-espresso-950/88"
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
            className="text-xs font-semibold uppercase tracking-[0.26em] text-caramel-300"
          >
            Chapter 01 · The Art of Coffee
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 font-serif text-[34px] font-bold leading-[1.08] text-cream-50 sm:text-[50px] lg:text-[58px]"
          >
            Born in Mist.{" "}
            <span className="italic text-caramel-200">Awakened by Fire.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-cream-100/80 sm:text-base"
          >
            Every Daily Brew harvest begins beneath the silver-oak canopy of Chikmagalur. We
            roast in whisper-quiet micro-lots and coarse-grind moments before steeping so every
            volatile note of dark cocoa and toasted hazelnut stays intact.
          </motion.p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {ROAST_METRICS.map(({ icon: Icon, value, label }, idx) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: 0.12 * idx }}
              className="rounded-2xl border border-white/15 bg-espresso-950/60 p-6 text-center backdrop-blur-md transition hover:border-caramel-400/50"
            >
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-caramel-400/40 bg-espresso-900/90 text-caramel-300">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 font-serif text-2xl font-bold text-cream-50 sm:text-3xl">
                {value}
              </p>
              <p className="mt-1.5 text-xs tracking-wide text-cream-100/75">{label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
