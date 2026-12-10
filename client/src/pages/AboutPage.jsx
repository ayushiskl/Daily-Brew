import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Droplets, Leaf, ShieldCheck, ThermometerSnowflake } from "lucide-react";
import { COFFEE_IMAGES } from "../assets/images";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { CoffeeImage } from "../components/ui/CoffeeImage";
import { Button } from "../components/ui/Button";

const CHAPTERS = [
  {
    number: "01",
    icon: Leaf,
    title: "Single-Estate Chikmagalur Arabica",
    body: "Every batch starts at 1,350-meter shade-grown estates in Chikmagalur, Karnataka. We roast exclusively 100% Arabica in weekly micro-lots — zero chicory, zero robusta filler, and zero burnt bitterness.",
  },
  {
    number: "02",
    icon: Droplets,
    title: "16-Hour Cold Extraction Craft",
    body: "Instead of flash-chilling hot espresso, we coarse-grind our beans at a 1:8 ratio and steep them slowly in cold-filtered water for 12–16 hours. Cold extraction yields naturally sweet cocoa notes with noticeably lower acidity.",
  },
  {
    number: "03",
    icon: ThermometerSnowflake,
    title: "Honest Food, Chilled Delivery",
    body: "Daily Brew is specialty food, never medicine and never sugary syrup. Our ready-to-drink bottles ship in insulated cold-chain packaging across India within 1–2 business days, ready to keep at 2–6°C in your fridge.",
  },
];

export function AboutPage() {
  return (
    <StorefrontLayout>
      {/* Editorial Hero Band */}
      <section className="border-b border-beige-200 bg-cream-100/70 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
                About Daily Brew
              </p>
              <h1 className="mt-3 font-serif text-[34px] font-bold leading-[1.12] text-espresso-900 sm:text-[46px]">
                Crafted Slowly for Calmer, Brighter Mornings.
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-espresso-muted sm:text-base">
                Daily Brew is an independent Indian D2C specialty coffee roastery dedicated to
                three essentials done extraordinarily well: ready-to-drink 16-hour cold brew,
                single-estate roasted Arabica beans, and pure freeze-dried instant coffee.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/products">
                  <Button variant="primary" size="md">
                    <span>Explore Our Coffees</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link to="/offers">
                  <Button variant="outline" size="md">
                    <span>View Active Offers</span>
                  </Button>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <CoffeeImage
                src={COFFEE_IMAGES.brandStoryRoastery}
                alt="Daily Brew small-batch roastery with roasted Chikmagalur Arabica beans"
                priority
                containerClassName="aspect-[4/3] w-full rounded-card border border-beige-200 shadow-card"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Three Craft Chapters */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CHAPTERS.map(({ number, icon: Icon, title, body }) => (
            <article
              key={number}
              className="rounded-card border border-beige-200 bg-white p-6 shadow-card sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-100 text-caramel-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-semibold text-espresso-muted">
                  {number}
                </span>
              </div>
              <h2 className="mt-5 font-serif text-xl font-semibold text-espresso-900">
                {title}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-espresso-muted">{body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Transparent Craft & Safety Promise */}
      <section className="border-t border-beige-200 bg-espresso-900 py-14 text-cream-50 sm:py-16">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-caramel-200">
              <ShieldCheck className="h-4 w-4 text-caramel-500" aria-hidden="true" />
              <span>Transparency First</span>
            </div>
            <h2 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
              Clear Caffeine Labels. Zero Health Hype.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-cream-100/80">
              Every 200 ml bottle of Daily Brew Cold Brew contains about 150 mg natural caffeine,
              and one cup of our Instant Coffee has about 60 mg. Coffee is food, not medicine —
              if you are pregnant, have a heart condition, or take medications, please consult your doctor.
            </p>
          </div>
          <Link to="/faq" className="shrink-0">
            <Button variant="caramel" size="md">
              <Coffee className="h-4 w-4" aria-hidden="true" />
              <span>Read Coffee FAQs</span>
            </Button>
          </Link>
        </div>
      </section>
    </StorefrontLayout>
  );
}
