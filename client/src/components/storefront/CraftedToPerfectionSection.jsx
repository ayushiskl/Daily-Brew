import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Clock, Leaf, Snowflake } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { Button } from "../ui/Button";

const CRAFT_PILLARS = [
  {
    icon: Leaf,
    title: "Hand-Picked Estate Cherries",
    body: "Only ripe red Arabica cherries harvested at peak sugar density — never bulk commodity blends.",
  },
  {
    icon: Clock,
    title: "16-Hour Patient Cold Steep",
    body: "Cold-filtered water extracts silky cocoa sweetness with up to 65% less acidity than hot brews.",
  },
  {
    icon: Snowflake,
    title: "Chilled From Roastery to Door",
    body: "Bottled cold, sealed fresh without preservatives, and shipped in insulated packs across India.",
  },
];

export function CraftedToPerfectionSection() {
  const sectionRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const primaryY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [28, -28]);

  return (
    <section
      ref={sectionRef}
      id="brand-story"
      aria-label="Crafted to Perfection"
      className="relative overflow-hidden bg-cream-50 py-20 text-espresso-900 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Parallax Editorial Photography Collage */}
          <div className="relative lg:col-span-6">
            <motion.div
              style={{ y: primaryY }}
              initial={{ opacity: 0, clipPath: "inset(8% 0% 8% 0% round 20px)" }}
              whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 20px)" }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden rounded-[20px] border border-beige-200 shadow-modal"
            >
              <img
                src={COFFEE_IMAGES.brandStoryRoastery}
                alt="Daily Brew small-batch coffee roasting and freshly roasted Arabica beans"
                loading="lazy"
                className="aspect-[4/5] w-full object-cover"
              />
            </motion.div>
          </div>

          {/* Editorial Narrative Column */}
          <div className="lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.55 }}
              className="text-xs font-semibold uppercase tracking-[0.22em] text-caramel-600"
            >
              Chapter 02 · Crafted to Perfection
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.65, delay: 0.08 }}
              className="mt-3 font-serif text-[32px] font-bold leading-[1.1] text-espresso-900 sm:text-[44px]"
            >
              Patience Is Our Most{" "}
              <span className="italic text-caramel-600">Unmistakable Ingredient.</span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-4 text-sm leading-relaxed text-espresso-muted sm:text-base"
            >
              Great cold brew cannot be rushed. Instead of flash-chilling bitter hot espresso, we
              let cold water gently coax out deep chocolate, caramel, and roasted almond notes over
              sixteen calm hours.
            </motion.p>

            <div className="mt-8 space-y-4">
              {CRAFT_PILLARS.map(({ icon: Icon, title, body }, idx) => (
                <motion.div
                  key={title}
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.5, delay: 0.1 * idx }}
                  className="flex items-start gap-4 rounded-2xl border border-beige-200 bg-white p-4 shadow-xs transition hover:border-caramel-400/70 hover:shadow-card"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream-100 text-caramel-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-espresso-900">{title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-espresso-muted sm:text-sm">
                      {body}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-8"
            >
              <Link to="/about">
                <Button variant="primary" size="md">
                  <span>Read Our Full Roastery Story</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
