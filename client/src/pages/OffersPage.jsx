import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, Check, Copy, RefreshCw, Sparkles } from "lucide-react";
import { fetchActiveOffer } from "../api/offersApi";
import { formatOfferDate } from "../utils/offerDateUtils";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { Button } from "../components/ui/Button";

export function OffersPage() {
  const [activeOffers, setActiveOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const loadOffers = () => {
    setLoading(true);
    setError("");
    fetchActiveOffer()
      .then((state) => setActiveOffers(state?.activeOffers || []))
      .catch((err) => {
        setActiveOffers([]);
        setError(err.message || "Could not load active promotions.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOffers();
  }, []);

  const handleCopy = async (offer) => {
    try {
      await navigator.clipboard.writeText(offer.promoCode);
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(offer.offerId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <StorefrontLayout>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
          Date-Gated Roastery Deals
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl">
          Active Promotional Offers
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-espresso-muted sm:text-base">
          Offers are evaluated dynamically from <code className="font-mono text-xs">offers.json</code>. Expired, disabled, and upcoming promotions hide automatically.
        </p>

        {loading ? (
          <div className="mt-8 h-44 animate-pulse rounded-card bg-cream-100" />
        ) : error ? (
          <div className="mt-8 rounded-card border border-status-danger/30 bg-status-dangerBg p-6 text-center">
            <AlertCircle className="mx-auto h-6 w-6 text-status-danger" aria-hidden="true" />
            <p className="mt-2 text-sm text-espresso-900">{error}</p>
            <Button variant="primary" size="sm" onClick={loadOffers} className="mt-4">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        ) : activeOffers.length === 0 ? (
          <div className="mt-8 rounded-card border border-beige-200 bg-white p-10 text-center shadow-card">
            <Sparkles className="mx-auto h-8 w-8 text-caramel-500" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-2xl font-semibold text-espresso-900">
              No Active Promotions Right Now
            </h2>
            <p className="mt-2 text-sm text-espresso-muted">
              Check back soon for our next small-batch harvest offer.
            </p>
            <Link to="/products" className="mt-6 inline-block">
              <Button variant="primary">Explore All Coffees</Button>
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {activeOffers.map((offer) => (
              <article
                key={offer.offerId}
                className="offer-banner-gradient rounded-card border border-caramel-500/30 p-6 text-cream-50 shadow-card sm:p-8"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-caramel-200">
                      <Sparkles className="h-3 w-3 text-caramel-500" aria-hidden="true" />
                      Active Now
                    </span>
                    <h2 className="mt-3 font-serif text-2xl font-bold text-cream-50 sm:text-3xl">
                      {offer.title}
                    </h2>
                    <p className="mt-2 max-w-xl text-sm text-cream-100/80">
                      {offer.description}
                    </p>
                    <p className="mt-3 font-mono text-xs text-caramel-200">
                      Valid: {formatOfferDate(offer.startDate)} – {formatOfferDate(offer.endDate)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 sm:items-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(offer)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-dashed border-caramel-200/70 bg-espresso-950/60 px-5 font-mono text-sm font-semibold tracking-widest text-caramel-200 hover:border-caramel-500"
                    >
                      <span>{offer.promoCode}</span>
                      {copiedId === offer.offerId ? (
                        <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <Copy className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                    <Link to="/products/classic-cold-brew">
                      <Button variant="caramel" size="sm">
                        Shop Eligible Packs
                      </Button>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </StorefrontLayout>
  );
}
