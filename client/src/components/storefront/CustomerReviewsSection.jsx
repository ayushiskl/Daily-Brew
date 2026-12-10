import { motion } from "framer-motion";
import { BadgeCheck, Quote, Star } from "lucide-react";
import { SectionHeading } from "../ui/SectionHeading";

const REVIEWS = [
  {
    id: "rev-1",
    author: "Asha R.",
    city: "Bengaluru",
    product: "Classic Cold Brew 6-Pack",
    rating: 5,
    verified: true,
    quote:
      "Smoothest cold brew I have had in India — zero bitterness, rich dark chocolate notes, and my 8 AM desk ritual now takes ten seconds.",
  },
  {
    id: "rev-2",
    author: "Rohit K.",
    city: "Mumbai",
    product: "Single-Estate Arabica Beans",
    rating: 5,
    verified: true,
    quote:
      "Followed the 1:8 cold steep guide on the box and it tasted straight out of a specialty café. Beans arrived super fresh with an incredible aroma.",
  },
  {
    id: "rev-3",
    author: "Meera S.",
    city: "New Delhi",
    product: "Hazelnut Cold Brew 6-Pack",
    rating: 5,
    verified: true,
    quote:
      "Finally a hazelnut cold brew without syrupy artificial sweetness. Just crisp roasted nuttiness and clean caffeine.",
  },
];

export function CustomerReviewsSection() {
  return (
    <section id="reviews" className="scroll-mt-20 py-14 sm:py-22">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Loved By Coffee Drinkers"
            title="4.8 Out of 5 Across Daily Rituals"
            subtitle="Verified reviews from home baristas and cold brew regulars across India."
          />

          <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-beige-200 bg-white px-4 py-2 shadow-sm sm:self-auto">
            <div className="flex items-center gap-0.5 text-caramel-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-caramel-500" aria-hidden="true" />
              ))}
            </div>
            <span className="font-mono text-xs font-semibold text-espresso-900">
              4.8 / 5.0 · 739 Reviews
            </span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {REVIEWS.map((review, index) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.07 }}
              className="flex flex-col rounded-card border border-beige-200 bg-white p-6 shadow-card"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-0.5 text-caramel-500">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-caramel-500" aria-hidden="true" />
                  ))}
                </div>
                <Quote className="h-5 w-5 text-beige-300" aria-hidden="true" />
              </div>

              <p className="mt-4 flex-1 text-[15px] leading-relaxed text-espresso-900">
                &ldquo;{review.quote}&rdquo;
              </p>

              <div className="mt-6 flex items-center justify-between border-t border-beige-200 pt-4">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-espresso-900">
                    <span>{review.author}</span>
                    {review.verified && (
                      <BadgeCheck
                        className="h-4 w-4 text-status-success"
                        aria-label="Verified Buyer"
                      />
                    )}
                  </p>
                  <p className="text-xs text-espresso-muted">{review.city}</p>
                </div>
                <span className="rounded-full bg-cream-100 px-2.5 py-1 text-[11px] font-medium text-espresso-700">
                  {review.product}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
