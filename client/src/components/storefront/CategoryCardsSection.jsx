import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { COFFEE_IMAGES } from "../../assets/images";
import { CoffeeImage } from "../ui/CoffeeImage";
import { SectionHeading } from "../ui/SectionHeading";

const CATEGORIES = [
  {
    slug: "cold-brew",
    title: "Cold Brew Packs",
    subtitle: "16-hour cold-extracted, low-acid & ready to pour over ice.",
    countLabel: "2 Signature Packs",
    imageKey: "classicColdBrew",
  },
  {
    slug: "coffee-beans",
    title: "Specialty Coffee Beans",
    subtitle: "Small-batch roasted single-estate Chikmagalur 100% Arabica.",
    countLabel: "Fresh Weekly Roast",
    imageKey: "arabicaBeans",
  },
  {
    slug: "instant-coffee",
    title: "Artisanal Instant Coffee",
    subtitle: "Freeze-dried micro-ground crystals for café crema in 10 seconds.",
    countLabel: "Zero Chicory",
    imageKey: "instantCoffee",
  },
];

export function CategoryCardsSection() {
  return (
    <section
      id="categories"
      className="scroll-mt-20 border-y border-beige-200/80 bg-cream-100/60 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Explore By Ritual"
          title="Three Ways to Brew Daily"
          subtitle="Whether you crave chilled ready-to-drink cold brew, freshly roasted whole beans, or effortless café-grade instant coffee."
          align="center"
        />

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORIES.map((category, index) => (
            <motion.div
              key={category.slug}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.08 }}
            >
              <Link
                to={`/products?category=${category.slug}`}
                className="group relative block overflow-hidden rounded-card border border-beige-200 bg-espresso-950 shadow-card transition-shadow duration-300 hover:shadow-card-hover"
              >
                <CoffeeImage
                  src={COFFEE_IMAGES[category.imageKey]}
                  alt={category.title}
                  containerClassName="aspect-[4/5] w-full"
                  className="transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-espresso-950/92 via-espresso-950/35 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 text-cream-50">
                  <span className="inline-block rounded-full border border-caramel-200/35 bg-espresso-950/60 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-caramel-200 backdrop-blur-sm">
                    {category.countLabel}
                  </span>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <h3 className="font-serif text-2xl font-semibold tracking-tight text-cream-50">
                      {category.title}
                    </h3>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-50/15 text-cream-50 backdrop-blur-sm transition duration-300 group-hover:bg-caramel-500 group-hover:text-espresso-950">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-cream-100/80">
                    {category.subtitle}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
