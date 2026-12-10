import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { fetchProducts } from "../api/productsApi";
import { useCart } from "../context/CartContext";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { HeroSection } from "../components/storefront/HeroSection";
import { FeaturedProductsSection } from "../components/storefront/FeaturedProductsSection";
import { CategoryCardsSection } from "../components/storefront/CategoryCardsSection";
import { BrandStorySection } from "../components/storefront/BrandStorySection";
import { BrewingExperienceSection } from "../components/storefront/BrewingExperienceSection";
import { PromotionalBannerSection } from "../components/storefront/PromotionalBannerSection";
import { CustomerReviewsSection } from "../components/storefront/CustomerReviewsSection";
import { NewsletterSection } from "../components/storefront/NewsletterSection";
import { Button } from "../components/ui/Button";

export function HomePage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = () => {
    setLoadingProducts(true);
    setError("");
    fetchProducts({ featured: "true" })
      .then((data) => setProducts(data))
      .catch((err) => {
        setProducts([]);
        setError(err.message || "Unable to load featured coffees from the backend API.");
      })
      .finally(() => setLoadingProducts(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <StorefrontLayout>
      <HeroSection />

      {error ? (
        <section className="mx-auto max-w-3xl px-4 py-14 text-center">
          <div className="rounded-card border border-status-danger/30 bg-status-dangerBg p-6">
            <AlertCircle className="mx-auto h-6 w-6 text-status-danger" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-espresso-900">{error}</p>
            <Button variant="primary" size="sm" onClick={loadProducts} className="mt-4">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry Loading Products</span>
            </Button>
          </div>
        </section>
      ) : (
        <FeaturedProductsSection
          products={products}
          loading={loadingProducts}
          onAddToBag={addItem}
        />
      )}

      <CategoryCardsSection />
      <BrandStorySection />
      <BrewingExperienceSection />
      <PromotionalBannerSection />
      <CustomerReviewsSection />
      <NewsletterSection />
    </StorefrontLayout>
  );
}
