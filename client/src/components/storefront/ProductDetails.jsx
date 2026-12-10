import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  Check,
  ChevronDown,
  Clock,
  Flame,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { resolveCoffeeImage } from "../../assets/images";
import { formatINR, getDiscountPercent } from "../../utils/formatters";
import { Button } from "../ui/Button";
import { CoffeeImage } from "../ui/CoffeeImage";
import { OfferBanner } from "./OfferBanner";

const BENEFIT_ICONS = {
  clock: Clock,
  leaf: Leaf,
  zap: Zap,
  sparkles: Sparkles,
  flame: Flame,
};

/**
 * Fully reusable, zero-hardcoding ProductDetails template (Part A).
 * Every piece of product content (gallery, title, pricing, discount,
 * 3 benefits, ingredients, serving instructions, 4 FAQs, reviews)
 * renders dynamically from the supplied product JSON object.
 */
export function ProductDetails({
  product,
  switcherProducts = [],
  offersOverride,
  offerNow,
  onAddToCart,
}) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Reset gallery, quantity, and FAQ accordion cleanly whenever slug/product changes
  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    setAddedFeedback(false);
    setOpenFaqIdx(0);
  }, [product?.slug]);

  if (!product) return null;

  const images = Array.isArray(product.images) ? product.images : [];
  const activeImage = images[selectedImageIdx] || images[0];
  const discountPct = getDiscountPercent(product.price, product.mrp, product.discount);
  const savingsAmount = Math.max(0, (product.mrp || 0) - (product.price || 0));
  const benefits = Array.isArray(product.benefits) ? product.benefits : [];
  const servingSteps = Array.isArray(product.howToServe) ? product.howToServe : [];
  const faqs = Array.isArray(product.faqs) ? product.faqs : [];
  const reviews = Array.isArray(product.reviews) ? product.reviews : [];

  const handleAddClick = () => {
    onAddToCart?.(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="pb-24 lg:pb-16" data-testid="product-details-template">
      {/* Breadcrumb + Live Multi-Product Template Switcher */}
      <div className="border-b border-beige-200 bg-cream-100/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-espresso-muted">
            <Link to="/" className="transition hover:text-espresso-900">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link to="/products" className="transition hover:text-espresso-900">
              {product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-espresso-900">{product.name}</span>
          </nav>

          {switcherProducts.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-espresso-muted">
                Switch JSON Product:
              </span>
              {switcherProducts.map((item) => {
                const isCurrent = item.slug === product.slug;
                return (
                  <Link
                    key={item.slug}
                    to={`/products/${item.slug}`}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      isCurrent
                        ? "bg-espresso-900 text-cream-50 shadow-sm"
                        : "border border-beige-300 bg-white text-espresso-800 hover:border-caramel-500 hover:text-caramel-600"
                    }`}
                  >
                    {item.name.replace(/^Daily Brew\s+/i, "")}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Above-the-Fold Product Split */}
      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Product Image Gallery */}
          <div className="lg:col-span-6">
            <div className="lg:sticky lg:top-24">
              <div className="relative overflow-hidden rounded-card border border-beige-200 bg-cream-100 shadow-card">
                <CoffeeImage
                  src={resolveCoffeeImage(activeImage?.imageKey)}
                  alt={activeImage?.alt || product.name}
                  priority
                  containerClassName="aspect-square w-full"
                />

                <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
                  {product.badge && (
                    <span className="rounded-full bg-espresso-900/90 px-3 py-1 text-xs font-semibold tracking-wide text-cream-50 backdrop-blur-sm">
                      {product.badge}
                    </span>
                  )}
                  <span className="rounded-full bg-cream-50/95 px-3 py-1 font-mono text-xs font-semibold text-espresso-900 shadow-sm">
                    {product.packSize}
                  </span>
                </div>

                {activeImage?.caption && (
                  <div className="absolute bottom-3 left-3 rounded-full bg-espresso-950/75 px-3 py-1 text-[11px] font-medium text-cream-100 backdrop-blur-sm">
                    {activeImage.caption}
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div
                  role="tablist"
                  aria-label="Product gallery thumbnails"
                  className="mt-3.5 grid grid-cols-3 gap-3 sm:grid-cols-4"
                >
                  {images.map((img, idx) => {
                    const selected = idx === selectedImageIdx;
                    return (
                      <button
                        key={`${img.imageKey}-${idx}`}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={`View image ${idx + 1}: ${img.caption || product.name}`}
                        onClick={() => setSelectedImageIdx(idx)}
                        className={`overflow-hidden rounded-xl border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 ${
                          selected
                            ? "border-caramel-500 shadow-sm"
                            : "border-transparent opacity-75 hover:opacity-100"
                        }`}
                      >
                        <CoffeeImage
                          src={resolveCoffeeImage(img.imageKey)}
                          alt={img.alt}
                          containerClassName="aspect-square w-full"
                        />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Product Info, Pricing, Offer, Add-to-Cart */}
          <div className="min-w-0 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
                {product.category}
              </span>
              <span className="font-mono text-xs text-espresso-muted">
                ID: {product.productId}
              </span>
            </div>

            <h1 className="mt-2 font-serif text-[30px] font-bold leading-[1.14] tracking-[-0.015em] text-espresso-900 sm:text-[42px]">
              {product.name}
            </h1>

            <p className="mt-1.5 font-mono text-sm font-medium text-espresso-700">
              {product.packSize}
            </p>

            {/* Rating Anchor */}
            {product.rating && (
              <a
                href="#product-reviews"
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-beige-200 bg-white px-3 py-1 text-xs font-medium text-espresso-900 transition hover:border-caramel-500"
              >
                <span className="flex items-center gap-0.5 text-caramel-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < Math.round(product.rating.average)
                          ? "fill-caramel-500 text-caramel-500"
                          : "text-beige-300"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </span>
                <span className="font-mono font-semibold">{product.rating.average}</span>
                <span className="text-espresso-muted">
                  ({product.rating.count} verified reviews)
                </span>
              </a>
            )}

            {product.tastingNotes && (
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-espresso-700">
                Tasting Notes:{" "}
                <span className="font-normal normal-case tracking-normal text-espresso-muted">
                  {product.tastingNotes}
                </span>
              </p>
            )}

            {/* Pricing & Discount Block */}
            <div className="mt-5 rounded-panel border border-beige-200 bg-white p-4 sm:p-5 shadow-sm">
              <div className="flex flex-wrap items-baseline gap-3">
                <span
                  data-testid="product-price"
                  className="font-mono text-3xl font-bold text-espresso-900"
                >
                  {formatINR(product.price)}
                </span>

                {product.mrp > product.price && (
                  <>
                    <span
                      data-testid="product-mrp"
                      className="font-mono text-base text-espresso-muted line-through"
                    >
                      {formatINR(product.mrp)}
                    </span>
                    <span
                      data-testid="product-discount"
                      className="rounded-full bg-caramel-200 px-3 py-1 font-mono text-xs font-bold text-espresso-950"
                    >
                      Save {formatINR(savingsAmount)} ({discountPct}% OFF)
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-xs text-espresso-muted">
                Inclusive of all taxes · Freshly packed in insulated cold-chain shippers
              </p>
            </div>

            {/* Product Description */}
            <p className="mt-5 text-[15px] leading-relaxed text-espresso-800 sm:text-base">
              {product.description}
            </p>

            {/* Reusable Date-Gated Inline Offer Banner */}
            <div className="mt-5">
              <OfferBanner
                variant="inline"
                offers={offersOverride}
                now={offerNow}
                dismissible={false}
              />
            </div>

            {/* Add-to-Cart Controls */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                aria-label="Select quantity"
                className="inline-flex min-h-[48px] items-center justify-between rounded-[12px] border border-beige-300 bg-white px-2 sm:w-36"
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-espresso-900 transition hover:bg-cream-100"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  data-testid="selected-quantity"
                  className="font-mono text-sm font-semibold text-espresso-900"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-espresso-900 transition hover:bg-cream-100"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <Button
                variant={addedFeedback ? "caramel" : "primary"}
                size="lg"
                onClick={handleAddClick}
                className="w-full flex-1 rounded-[12px]"
                data-testid="add-to-cart-button"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added to Cart</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Add to Cart · {formatINR(product.price * quantity)}
                    </span>
                  </>
                )}
              </Button>
            </div>

            {/* Operational Micro-Facts */}
            <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-beige-200 pt-5 text-xs text-espresso-muted sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-caramel-600" aria-hidden="true" />
                <span>Ships in 1–2 business days · 3–7 day delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <Snowflake className="h-4 w-4 shrink-0 text-caramel-600" aria-hidden="true" />
                <span>Best stored at 2–6°C · Finish within 7 days opened</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Key Benefits Section */}
      {benefits.length > 0 && (
        <section
          aria-labelledby="benefits-heading"
          className="mx-auto mt-14 max-w-7xl px-4 sm:mt-20 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
              Why You&apos;ll Love It
            </p>
            <h2
              id="benefits-heading"
              className="mt-2 font-serif text-[26px] font-semibold text-espresso-900 sm:text-[34px]"
            >
              Three Craft Benefits in Every Pour
            </h2>
          </div>

          <div
            data-testid="product-benefits"
            className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            {benefits.map((benefit, idx) => {
              const Icon = BENEFIT_ICONS[benefit.icon] || Sparkles;
              return (
                <article
                  key={`${benefit.title}-${idx}`}
                  className="rounded-card border border-beige-200 bg-white p-6 shadow-card"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-100 text-caramel-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-espresso-900">
                    {benefit.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-espresso-muted">
                    {benefit.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Ingredients & How to Serve 2-Column Editorial Section */}
      <section className="mx-auto mt-14 max-w-7xl px-4 sm:mt-20 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Ingredients Card */}
          {product.ingredients && (
            <div
              data-testid="product-ingredients"
              className="rounded-card border border-beige-200 bg-white p-6 shadow-card sm:p-8"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
                Clean Label
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-espresso-900 sm:text-[28px]">
                Ingredients &amp; Nutrition
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso-800 sm:text-[15px]">
                {product.ingredients.summary}
              </p>

              {Array.isArray(product.ingredients.items) &&
                product.ingredients.items.length > 0 && (
                  <ul className="mt-4 space-y-2 text-sm text-espresso-muted">
                    {product.ingredients.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-caramel-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

              {Array.isArray(product.ingredients.dietaryTags) &&
                product.ingredients.dietaryTags.length > 0 && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {product.ingredients.dietaryTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-beige-200 bg-cream-100/80 px-3 py-1 text-xs font-medium text-espresso-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

              {product.ingredients.nutrition && (
                <div className="mt-6 grid grid-cols-2 gap-3 rounded-panel border border-beige-200 bg-cream-50 p-4 sm:grid-cols-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-espresso-muted">
                      Caffeine
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-espresso-900">
                      {product.ingredients.nutrition.caffeineMg} mg
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-espresso-muted">
                      Calories
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-espresso-900">
                      {product.ingredients.nutrition.caloriesKcal} kcal
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-espresso-muted">
                      Added Sugar
                    </p>
                    <p className="mt-1 font-mono text-sm font-bold text-espresso-900">
                      {product.ingredients.nutrition.addedSugarGrams} g
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-espresso-muted">
                      Serving
                    </p>
                    <p className="mt-1 font-mono text-xs font-semibold text-espresso-900">
                      {product.ingredients.nutrition.servingSize}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* How to Serve Card */}
          {servingSteps.length > 0 && (
            <div
              data-testid="product-how-to-serve"
              className="rounded-card border border-beige-200 bg-cream-100/70 p-6 shadow-card sm:p-8"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
                Serving Ritual
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-espresso-900 sm:text-[28px]">
                How to Serve
              </h2>

              <ol className="mt-5 space-y-4">
                {servingSteps.map((step) => (
                  <li
                    key={step.step}
                    className="flex items-start gap-3.5 rounded-panel border border-beige-200 bg-white p-4"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-espresso-900 font-mono text-xs font-bold text-caramel-200">
                      {step.step}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-base font-semibold text-espresso-900">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-espresso-muted">
                        {step.instruction}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {/* Four Product FAQs Accordion */}
      {faqs.length > 0 && (
        <section
          aria-labelledby="product-faqs-heading"
          className="mx-auto mt-14 max-w-4xl px-4 sm:mt-20 sm:px-6 lg:px-8"
        >
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
              Questions Answered
            </p>
            <h2
              id="product-faqs-heading"
              className="mt-2 font-serif text-[26px] font-semibold text-espresso-900 sm:text-[34px]"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div data-testid="product-faqs" className="mt-7 space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-panel border border-beige-200 bg-white shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex min-h-[54px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium text-espresso-900 transition hover:bg-cream-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
                  >
                    <span className="text-sm sm:text-[15px]">{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-caramel-600 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-beige-200/70 px-5 py-4 text-sm leading-relaxed text-espresso-muted">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Customer Reviews & Ratings Block */}
      {reviews.length > 0 && (
        <section
          id="product-reviews"
          aria-labelledby="product-reviews-heading"
          className="mx-auto mt-14 max-w-7xl scroll-mt-24 px-4 sm:mt-20 sm:px-6 lg:px-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
                Verified Coffee Drinkers
              </p>
              <h2
                id="product-reviews-heading"
                className="mt-2 font-serif text-[26px] font-semibold text-espresso-900 sm:text-[34px]"
              >
                Customer Reviews
              </h2>
            </div>

            {product.rating && (
              <div className="inline-flex items-center gap-3 self-start rounded-full border border-beige-200 bg-white px-4 py-2 shadow-sm sm:self-auto">
                <div className="flex items-center gap-0.5 text-caramel-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-caramel-500" aria-hidden="true" />
                  ))}
                </div>
                <span className="font-mono text-xs font-semibold text-espresso-900">
                  {product.rating.average} / 5.0 · {product.rating.count} reviews
                </span>
              </div>
            )}
          </div>

          <div
            data-testid="product-reviews"
            className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            {reviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col rounded-card border border-beige-200 bg-white p-6 shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-caramel-500">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-caramel-500"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  {review.date && (
                    <span className="font-mono text-[11px] text-espresso-muted">
                      {review.date}
                    </span>
                  )}
                </div>

                {review.title && (
                  <h3 className="mt-3 font-serif text-base font-semibold text-espresso-900">
                    {review.title}
                  </h3>
                )}

                <p className="mt-2 flex-1 text-sm leading-relaxed text-espresso-muted">
                  &ldquo;{review.comment}&rdquo;
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-beige-200 pt-3.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-espresso-900">
                    <span>{review.author}</span>
                    {review.verified && (
                      <BadgeCheck
                        className="h-4 w-4 text-status-success"
                        aria-label="Verified Buyer"
                      />
                    )}
                  </span>
                  {review.city && (
                    <span className="text-espresso-muted">{review.city}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Mobile-First Sticky Purchase Bar (Optimized for 375px) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-beige-200 bg-cream-50/95 px-4 py-3 backdrop-blur-md shadow-modal lg:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-espresso-muted">
              {product.name}
            </p>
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
          </div>

          <Button
            variant={addedFeedback ? "caramel" : "primary"}
            size="md"
            onClick={handleAddClick}
            className="shrink-0"
          >
            {addedFeedback ? "Added!" : "Add to Cart"}
          </Button>
        </div>
      </div>
    </div>
  );
}
