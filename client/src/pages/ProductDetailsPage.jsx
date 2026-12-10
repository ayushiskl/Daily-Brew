import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { fetchProductBySlug, fetchProducts } from "../api/productsApi";
import { useCart } from "../context/CartContext";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { ProductDetails } from "../components/storefront/ProductDetails";
import { Button } from "../components/ui/Button";

export function ProductDetailsPage() {
  const { slug } = useParams();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });

    Promise.all([fetchProductBySlug(slug), fetchProducts().catch(() => [])])
      .then(([loadedProduct, allProducts]) => {
        if (!active) return;
        setProduct(loadedProduct);
        setCatalog(allProducts);
      })
      .catch((err) => {
        if (!active) return;
        setProduct(null);
        setError(err.message || "Could not load product details.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <StorefrontLayout>
      {loading ? (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="aspect-square animate-pulse rounded-card bg-cream-100 lg:col-span-6" />
            <div className="space-y-4 lg:col-span-6">
              <div className="h-4 w-28 animate-pulse rounded bg-cream-100" />
              <div className="h-10 w-3/4 animate-pulse rounded bg-cream-100" />
              <div className="h-24 w-full animate-pulse rounded-panel bg-cream-100" />
              <div className="h-20 w-full animate-pulse rounded bg-cream-100" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-cream-100" />
            </div>
          </div>
        </div>
      ) : error || !product ? (
        <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-status-dangerBg text-status-danger">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-serif text-3xl font-bold text-espresso-900">
            Coffee Blend Not Found
          </h1>
          <p className="mt-2 text-sm text-espresso-muted">
            {error || `We couldn't find a product matching "${slug}".`}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/products/classic-cold-brew">
              <Button variant="primary" size="md">
                View Classic Cold Brew
              </Button>
            </Link>
            <Link to="/products">
              <Button variant="outline" size="md">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>All Products</span>
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <ProductDetails
          product={product}
          switcherProducts={catalog}
          onAddToCart={addItem}
        />
      )}
    </StorefrontLayout>
  );
}
