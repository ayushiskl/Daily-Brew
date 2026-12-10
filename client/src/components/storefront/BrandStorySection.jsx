import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Leaf, ThermometerSnowflake, Timer } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { CoffeeImage } from "../ui/CoffeeImage";
import { SectionHeading } from "../ui/SectionHeading";
import { Button } from "../ui/Button";

const CRAFT_METRICS = [
  { icon: Timer, value: "16 Hours", label: "Slow Cold Extraction" },
  { icon: Leaf, value: "100% Arabica", label: "Chikmagalur Single Estate" },
  { icon: ThermometerSnowflake, value: "2–6°C", label: "Chilled Cold-Chain Craft" },
];

export function BrandStorySection() {
  return (
    <section id="brand-story" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -bottom-3 -right-3 hidden h-full w-full rounded-card border border-caramel-500/40 sm:block"
              />
              <CoffeeImage
                src={COFFEE_IMAGES.brandStoryRoastery}
                alt="Freshly roasted Daily Brew Chikmagalur Arabica beans and slow-drip cold brew tower"
                containerClassName="relative aspect-[4/3] w-full rounded-card border border-beige-200 shadow-card"
              />
              <div className="absolute bottom-4 left-4 rounded-xl border border-white/15 bg-espresso-950/85 px-4 py-3 text-cream-50 backdrop-blur-md">
                <p className="font-mono text-[11px] uppercase tracking-widest text-caramel-200">
                  Roasted Weekly
                </p>
                <p className="mt-0.5 font-serif text-base font-semibold">
                  Small-Batch Bengaluru Roastery
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <SectionHeading
              eyebrow="Our Craft & Origin"
              title="Slow Extraction. Honest Coffee. Zero Shortcuts."
              subtitle="Daily Brew began with a simple frustration: bottled cold coffee was either loaded with sugar or burnt by heat. We partner directly with shade-grown estates in Chikmagalur, coarse-grind each micro-lot, and steep in cold filtered water for 16 patient hours."
            />

            <p className="mt-4 text-[15px] leading-relaxed text-espresso-muted">
              The result is a naturally sweet, cocoa-forward cup with 150 mg clean caffeine
              per bottle and zero preservatives — crafted as honest specialty food you can
              pour every morning in seconds.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              {CRAFT_METRICS.map(({ icon: Icon, value, label }) => (
                <div
                  key={label}
                  className="rounded-panel border border-beige-200 bg-white p-4 shadow-sm"
                >
                  <Icon className="h-5 w-5 text-caramel-600" aria-hidden="true" />
                  <p className="mt-2.5 font-serif text-xl font-bold text-espresso-900">
                    {value}
                  </p>
                  <p className="mt-0.5 text-xs text-espresso-muted">{label}</p>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Link to="/about">
                <Button variant="outline" size="md">
                  <span>Read Our Full Story</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
