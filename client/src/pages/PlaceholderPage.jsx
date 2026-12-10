import { Link } from "react-router-dom";
import { ArrowLeft, Coffee } from "lucide-react";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { Button } from "../components/ui/Button";

export function PlaceholderPage({ title, eyebrow, description }) {
  return (
    <StorefrontLayout>
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center justify-center px-4 py-20 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-espresso-900 text-caramel-200 shadow-card">
          <Coffee className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-espresso-muted sm:text-base">
          {description}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/products/classic-cold-brew">
            <Button variant="primary" size="md">
              Explore Classic Cold Brew
            </Button>
          </Link>
          <Link to="/">
            <Button variant="outline" size="md">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Button>
          </Link>
        </div>
      </div>
    </StorefrontLayout>
  );
}
