import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertCircle, RefreshCw } from "lucide-react";
import { fetchProducts } from "../api/productsApi";
import { useCart } from "../context/CartContext";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { FeaturedProductsSection } from "../components/storefront/FeaturedProductsSection";
import { Button } from "../components/ui/Button";

const CATEGORY_TABS = [
  { slug: "all", label: "All Coffees" },
  { slug: "cold-brew", label: "Cold Brew" },
  { slug: "coffee-beans", label: "Coffee Beans" },
  { slug: "instant-coffee", label: "Instant Coffee" },
];

export function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get("category") || "all";
  const { addItem } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = () => {
    setLoading(true);
    setError("");
    const params = activeCategory === "all" ? {} : { category: activeCategory };
    fetchProducts(params)
      .then((data) => setProducts(data))
      .catch((err) => {
        setProducts([]);
        setError(err.message || "Unable to fetch products right now.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, [activeCategory]);

  const handleCategoryChange = (slug) => {
    if (slug === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  return (
    <StorefrontLayout>
      <div className="border-b border-beige-200 bg-cream-100/70">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
            Daily Brew Collection
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl">
            Small-Batch Specialty Coffee
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-espresso-muted sm:text-base">
            Explore our small-batch 16-hour cold brews, single-estate Chikmagalur Arabica beans,
            and smooth artisanal instant blends.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORY_TABS.map((tab) => {
              const selected = activeCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => handleCategoryChange(tab.slug)}
                  className={`min-h-[40px] rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition ${
                    selected
                      ? "bg-espresso-900 text-cream-50 shadow-sm"
                      : "border border-beige-300 bg-white text-espresso-800 hover:border-caramel-500"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {error ? (
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <div className="rounded-card border border-status-danger/30 bg-status-dangerBg p-6">
            <AlertCircle className="mx-auto h-6 w-6 text-status-danger" aria-hidden="true" />
            <p className="mt-2 text-sm text-espresso-900">{error}</p>
            <Button variant="primary" size="sm" onClick={loadProducts} className="mt-4">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        </div>
      ) : (
        <FeaturedProductsSection
          products={products}
          loading={loading}
          onAddToBag={addItem}
        />
      )}
    </StorefrontLayout>
  );
}
