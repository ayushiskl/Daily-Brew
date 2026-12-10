import { useEffect, useState } from "react";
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

export function HomePage() {
  const { addItem } = useCart();
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    let active = true;
    fetchProducts({ featured: "true" })
      .then((data) => {
        if (active) setProducts(data);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <StorefrontLayout>
      <HeroSection />
      <FeaturedProductsSection
        products={products}
        loading={loadingProducts}
        onAddToBag={addItem}
      />
      <CategoryCardsSection />
      <BrandStorySection />
      <BrewingExperienceSection />
      <PromotionalBannerSection />
      <CustomerReviewsSection />
      <NewsletterSection />
    </StorefrontLayout>
  );
}
