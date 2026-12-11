import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Plus, Star } from "lucide-react";
import { resolveCoffeeImage } from "../../assets/images";
import { formatINR, getDiscountPercent } from "../../utils/formatters";
import { CoffeeImage } from "../ui/CoffeeImage";
import { SectionHeading } from "../ui/SectionHeading";
import { Button } from "../ui/Button";

export function FeaturedProductsSection({
  products = [],
  loading = false,
  onAddToBag,
}) {
  const [addedSlug, setAddedSlug] = useState(null);

  const handleQuickAdd = (product) => {
    setAddedSlug(product.slug);
    onAddToBag?.(product, 1);
    setTimeout(() => {
      setAddedSlug((current) => (current === product.slug ? null : current));
    }, 1500);
  };

  return (
    <section id="featured-products" className="scroll-mt-20 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Signature Collection"
            title="Crafted for Every Morning Pour"
            subtitle="Slow-steeped cold brews, single-estate Chikmagalur beans, and artisanal instant blends roasted fresh in small batches."
          />
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-caramel-600 transition hover:text-espresso-900"
          >
            <span>View Full Collection</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-card border border-beige-200 bg-white p-3.5 shadow-card"
                >
                  <div className="aspect-[3/4] animate-pulse rounded-xl bg-cream-100" />
                  <div className="mt-4 h-4 w-24 animate-pulse rounded bg-cream-100" />
                  <div className="mt-2.5 h-6 w-3/4 animate-pulse rounded bg-cream-100" />
                  <div className="mt-3 h-10 w-full animate-pulse rounded-lg bg-cream-100" />
                </div>
              ))
            : products.map((product, index) => {
                const discount = getDiscountPercent(
                  product.price,
                  product.mrp,
                  product.discount
                );
                const isAdded = addedSlug === product.slug;
                const primaryImg = product.images?.[0];

                return (
                  <motion.article
                    key={product.slug}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group flex flex-col overflow-hidden rounded-card border border-beige-200 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
                  >
                    <Link
                      to={`/products/${product.slug}`}
                      className="relative block overflow-hidden bg-cream-100"
                    >
                      <CoffeeImage
                        src={resolveCoffeeImage(primaryImg?.imageKey)}
                        alt={primaryImg?.alt || `${product.name} — ${product.packSize}`}
                        containerClassName="aspect-[3/4] w-full"
                        className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                      />

                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        {product.badge && (
                          <span className="rounded-full bg-espresso-900/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-cream-50 backdrop-blur-sm">
                            {product.badge}
                          </span>
                        )}
                        {discount > 0 && (
                          <span className="rounded-full bg-caramel-500 px-2.5 py-1 font-mono text-[11px] font-bold text-espresso-950">
                            -{discount}%
                          </span>
                        )}
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold uppercase tracking-[0.12em] text-caramel-600">
                          {product.category}
                        </span>
                        {product.rating && (
                          <span className="inline-flex items-center gap-1 font-medium text-espresso-800">
                            <Star
                              className="h-3.5 w-3.5 fill-caramel-500 text-caramel-500"
                              aria-hidden="true"
                            />
                            <span>{product.rating.average}</span>
                            <span className="text-espresso-muted">
                              ({product.rating.count})
                            </span>
                          </span>
                        )}
                      </div>

                      <Link
                        to={`/products/${product.slug}`}
                        className="mt-2 font-serif text-[20px] font-semibold leading-snug text-espresso-900 transition group-hover:text-caramel-600"
                      >
                        {product.name}
                      </Link>

                      <p className="mt-1 font-mono text-xs text-espresso-muted">
                        {product.packSize}
                      </p>

                      {product.tastingNotes && (
                        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-espresso-muted">
                          {product.tastingNotes}
                        </p>
                      )}

                      <div className="mt-auto pt-4">
                        <div className="flex items-baseline gap-2">
                          <span className="font-mono text-lg font-bold text-espresso-900">
                            {formatINR(product.price)}
                          </span>
                          {product.mrp > product.price && (
                            <span className="font-mono text-xs text-espresso-muted line-through">
                              {formatINR(product.mrp)}
                            </span>
                          )}
                        </div>

                        <div className="mt-3.5 grid grid-cols-2 gap-2">
                          <Link
                            to={`/products/${product.slug}`}
                            className="inline-flex min-h-[40px] items-center justify-center rounded-[10px] border border-beige-300 px-3 text-xs font-semibold text-espresso-900 transition hover:border-espresso-900 hover:bg-cream-100"
                          >
                            Details
                          </Link>
                          <Button
                            variant={isAdded ? "caramel" : "primary"}
                            size="sm"
                            onClick={() => handleQuickAdd(product)}
                            className="w-full px-3 text-xs"
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Add</span>
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
        </div>
      </div>
    </section>
  );
}
