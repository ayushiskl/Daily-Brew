import { useEffect, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { fetchProducts } from "../api/productsApi";
import { useCart } from "../context/CartContext";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { HeroSection } from "../components/storefront/HeroSection";
import { TheArtOfCoffeeSection } from "../components/storefront/TheArtOfCoffeeSection";
import { CraftedToPerfectionSection } from "../components/storefront/CraftedToPerfectionSection";
import { FeaturedProductsSection } from "../components/storefront/FeaturedProductsSection";
import { ThePerfectPourSection } from "../components/storefront/ThePerfectPourSection";
import { MeetBrewBuddySection } from "../components/storefront/MeetBrewBuddySection";
import { YourDailyRitualSection } from "../components/storefront/YourDailyRitualSection";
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
        setError(err.message || "Unable to load featured coffees right now.");
      })
      .finally(() => setLoadingProducts(false));
  };

  useEffect(() => {
    loadProducts();
  }, []);

  return (
    <StorefrontLayout>
      {/* Full-Screen Autoplaying Coffee Pour Hero */}
      <HeroSection />

      {/* Section 1 – The Art of Coffee (Full-Width Roasting & Grinding Film) */}
      <TheArtOfCoffeeSection />

      {/* Section 2 – Crafted to Perfection (Scroll Parallax & Editorial Story) */}
      <CraftedToPerfectionSection />

      {/* Section 3 – Our Signature Collection (Live Backend Products) */}
      {error ? (
        <section id="featured-products" className="mx-auto max-w-3xl px-4 py-14 text-center">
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

      {/* Section 4 – The Perfect Pour (Widescreen Cold Brew Pour Film) */}
      <ThePerfectPourSection />

      {/* Section 5 – Meet Brew Buddy (Interactive Floating AI Concierge Preview) */}
      <MeetBrewBuddySection />

      {/* Section 6 – Your Daily Ritual (Luxury Closing CTA -> Footer) */}
      <YourDailyRitualSection />
    </StorefrontLayout>
  );
}
