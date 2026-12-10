import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, RefreshCw, Sparkles } from "lucide-react";
import { fetchProducts } from "../../api/productsApi";
import { fetchAllOffers } from "../../api/offersApi";
import { resolveCoffeeImage } from "../../assets/images";
import { formatINR } from "../../utils/formatters";
import { formatOfferDate } from "../../utils/offerDateUtils";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { DataTable } from "../../components/admin/DataTable";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { EmptyState } from "../../components/admin/EmptyState";
import { Button } from "../../components/ui/Button";

export function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCatalog = () => {
    setLoading(true);
    setError("");
    Promise.all([fetchProducts(), fetchAllOffers()])
      .then(([prodData, offerData]) => {
        setProducts(prodData);
        setOffers(offerData);
      })
      .catch((err) => {
        setError(err.message || "Could not load products and offers from Express API.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const productColumns = [
    {
      key: "product",
      label: "Product",
      render: (p) => (
        <div className="flex items-center gap-3">
          <img
            src={resolveCoffeeImage(p.images?.[0]?.imageKey)}
            alt={p.name}
            className="h-12 w-12 shrink-0 rounded-lg object-cover border border-beige-200 bg-cream-100"
          />
          <div>
            <p className="font-serif font-semibold text-espresso-900">{p.name}</p>
            <p className="font-mono text-[11px] text-espresso-muted">
              {p.slug} · {p.packSize}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      render: (p) => <StatusBadge tone="muted">{p.category}</StatusBadge>,
    },
    {
      key: "pricing",
      label: "Price / MRP",
      render: (p) => (
        <div className="font-mono text-xs">
          <span className="font-bold text-espresso-900">{formatINR(p.price)}</span>{" "}
          <span className="text-espresso-muted line-through">{formatINR(p.mrp)}</span>
          <span className="ml-1.5 text-status-success">(-{p.discount}%)</span>
        </div>
      ),
    },
    {
      key: "content",
      label: "JSON Sections",
      render: (p) => (
        <span className="font-mono text-xs text-espresso-muted">
          {p.benefits?.length || 0} benefits · {p.faqs?.length || 0} FAQs ·{" "}
          {p.reviews?.length || 0} reviews
        </span>
      ),
    },
    {
      key: "preview",
      label: "Storefront",
      render: (p) => (
        <Link
          to={`/products/${p.slug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-caramel-600 hover:text-espresso-900"
        >
          <span>Open Page</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ),
    },
  ];

  const offerColumns = [
    {
      key: "title",
      label: "Offer & Code",
      render: (o) => (
        <div>
          <p className="font-semibold text-espresso-900">{o.title}</p>
          <p className="mt-0.5 font-mono text-xs text-caramel-600">{o.promoCode}</p>
        </div>
      ),
    },
    {
      key: "window",
      label: "Configured Schedule (offers.json)",
      render: (o) => (
        <span className="font-mono text-xs text-espresso-800">
          {formatOfferDate(o.startDate)} → {formatOfferDate(o.endDate)}
        </span>
      ),
    },
    {
      key: "flag",
      label: "Config Active",
      render: (o) => (
        <StatusBadge tone={o.isActive ? "success" : "disabled"}>
          {o.isActive ? "Enabled" : "Disabled"}
        </StatusBadge>
      ),
    },
    {
      key: "runtimeStatus",
      label: "Live Storefront Status",
      render: (o) => (
        <StatusBadge tone={o.runtimeStatus} className="uppercase">
          {o.runtimeStatus}
        </StatusBadge>
      ),
    },
  ];

  return (
    <AdminLayout
      title="Products & Promotional Offers"
      subtitle="Live view of JSON-driven Part A products and date-gated offer configurations"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-espresso-muted">
          Products read dynamically from <code className="font-mono">data/products/*.json</code>;
          offers read from <code className="font-mono">data/offers.json</code> and sync to MongoDB.
        </p>
        <Button variant="ghost" size="sm" onClick={loadCatalog} loading={loading}>
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </Button>
      </div>

      {error ? (
        <EmptyState
          tone="error"
          title="Could Not Load Catalog"
          description={error}
          actionLabel="Retry"
          onAction={loadCatalog}
        />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 font-serif text-xl font-semibold text-espresso-900">
              JSON-Driven Coffee Catalog ({products.length})
            </h2>
            <DataTable
              columns={productColumns}
              rows={products}
              loading={loading}
              rowKey={(row) => row.slug}
            />
          </section>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-caramel-600" aria-hidden="true" />
              <h2 className="font-serif text-xl font-semibold text-espresso-900">
                Date-Gated Promotional Offers ({offers.length})
              </h2>
            </div>
            <DataTable
              columns={offerColumns}
              rows={offers}
              loading={loading}
              rowKey={(row) => row.offerId}
            />
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
