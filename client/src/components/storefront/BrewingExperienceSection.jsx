import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Clock, Snowflake } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { SectionHeading } from "../ui/SectionHeading";

const BREWING_STEPS = [
  {
    step: "01",
    title: "Coarse Grind, 1:8 Ratio",
    duration: "2 mins",
    image: COFFEE_IMAGES.arabicaBeans,
    imageAlt: "Freshly roasted Daily Brew Chikmagalur Arabica beans ready for coarse grinding",
    summary:
      "Combine 1 part coarse-ground Daily Brew Arabica with 8 parts chilled filtered water in a clean carafe.",
    tip: "Coarse grounds prevent over-extraction bitterness and keep the brew silky.",
  },
  {
    step: "02",
    title: "Slow Cold Steep",
    duration: "12–16 hours",
    image: COFFEE_IMAGES.brewingExperience,
    imageAlt: "Home cold brew steeping carafe, crystal ice glass, and coarse coffee grounds",
    summary:
      "Cover and steep slowly in the refrigerator between 2–6°C for 12 to 16 hours to unlock natural sweetness.",
    tip: "Cold extraction yields up to 65% less acidity than hot-brewed coffee.",
  },
  {
    step: "03",
    title: "Strain & Pour Over Ice",
    duration: "Serve chilled",
    image: COFFEE_IMAGES.heroColdBrew,
    imageAlt: "Chilled glass of Daily Brew cold brew poured over crystal ice",
    summary:
      "Double-strain into a glass jar. Pour over crystal ice, enjoy black, or finish with cold oat milk.",
    tip: "Keep refrigerated at 2–6°C and finish within 7 days of opening.",
  },
];

export function BrewingExperienceSection() {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStep = BREWING_STEPS[activeIndex] || BREWING_STEPS[0];

  return (
    <section
      id="brew-guide"
      className="scroll-mt-20 border-y border-beige-200/80 bg-cream-100/75 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The Brewing Ritual"
          title="Master Cold Brew at Home in Three Calm Steps"
          subtitle="Brewing with our coarse-ground Arabica beans? Tap each step below to follow our roaster's exact 1:8 cold-steep recipe."
        />

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-3.5 lg:col-span-6">
            {BREWING_STEPS.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-pressed={isSelected}
                  className={`w-full rounded-panel border p-5 text-left transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 ${
                    isSelected
                      ? "border-caramel-500 bg-white shadow-card"
                      : "border-beige-200 bg-cream-50/70 hover:border-beige-300 hover:bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors ${
                          isSelected
                            ? "bg-espresso-900 text-caramel-200"
                            : "bg-cream-100 text-espresso-700"
                        }`}
                      >
                        {item.step}
                      </span>
                      <h3 className="font-serif text-lg sm:text-xl font-semibold text-espresso-900">
                        {item.title}
                      </h3>
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cream-100 px-2.5 py-1 font-mono text-[11px] font-medium text-espresso-700">
                      <Clock className="h-3 w-3 text-caramel-600" aria-hidden="true" />
                      {item.duration}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-espresso-muted">
                    {item.summary}
                  </p>

                  {isSelected && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 rounded-lg bg-cream-50 px-3.5 py-2.5 text-xs font-medium text-espresso-800 border border-beige-200"
                    >
                      <span className="font-semibold text-caramel-600">Roaster&apos;s Note: </span>
                      {item.tip}
                    </motion.p>
                  )}
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-card border border-beige-200 bg-white shadow-card">
              <div className="relative aspect-[3/2] w-full overflow-hidden bg-espresso-950">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentStep.step}
                    src={currentStep.image}
                    alt={currentStep.imageAlt}
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1, scale: 1 }
                        : { opacity: 1, scale: [1.02, 1.09, 1.02] }
                    }
                    exit={{ opacity: 0 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.25 }
                        : {
                            opacity: { duration: 0.45 },
                            scale: { duration: 14, repeat: Infinity, ease: "easeInOut" },
                          }
                    }
                    className="h-full w-full object-cover will-change-transform"
                  />
                </AnimatePresence>
              </div>
              <div className="p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-100 text-caramel-600">
                    <Snowflake className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-serif text-lg font-semibold text-espresso-900">
                      Freshness &amp; Cold Storage Care
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-espresso-muted">
                      Keep Daily Brew cold brew refrigerated at{" "}
                      <span className="font-mono font-medium text-espresso-900">2–6°C</span> and
                      finish within <span className="font-medium text-espresso-900">7 days</span> of
                      opening. Store coffee beans airtight away from sunlight and enjoy within 4 weeks.
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-beige-200 pt-3.5 text-xs text-espresso-muted">
                  <span>
                    Viewing Step{" "}
                    <strong className="font-mono text-espresso-900">{currentStep.step}</strong>
                  </span>
                  <span className="font-mono text-caramel-600">{currentStep.duration}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
