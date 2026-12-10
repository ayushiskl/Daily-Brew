import { Link } from "react-router-dom";
import { Coffee, ShieldCheck } from "lucide-react";

export function Footer({ apiOnline }) {
  return (
    <footer className="bg-espresso-900 text-cream-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-caramel-500/50 bg-espresso-800 text-caramel-200">
                <Coffee className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-serif text-2xl font-bold text-cream-50">
                Daily Brew
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-100/70">
              Small-batch 16-hour cold brew, single-estate Chikmagalur Arabica beans, and
              artisanal instant coffee — crafted for calmer, brighter mornings.
            </p>
            <p className="mt-4 font-mono text-xs text-caramel-200/80">
              Cold Brew: 150 mg caffeine · Instant: 60 mg / cup
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-200">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-100/75">
              <li>
                <Link to="/products/classic-cold-brew" className="transition hover:text-cream-50">
                  Classic Cold Brew
                </Link>
              </li>
              <li>
                <Link to="/products/hazelnut-cold-brew" className="transition hover:text-cream-50">
                  Hazelnut Cold Brew
                </Link>
              </li>
              <li>
                <Link to="/products/chikmagalur-arabica-beans" className="transition hover:text-cream-50">
                  Arabica Coffee Beans
                </Link>
              </li>
              <li>
                <Link to="/products/artisanal-instant-coffee" className="transition hover:text-cream-50">
                  Artisanal Instant
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-200">
              Discover
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-100/75">
              <li>
                <Link to="/about" className="transition hover:text-cream-50">
                  Our Roastery Story
                </Link>
              </li>
              <li>
                <Link to="/offers" className="transition hover:text-cream-50">
                  Active Offers
                </Link>
              </li>
              <li>
                <Link to="/products" className="transition hover:text-cream-50">
                  Full Coffee Catalog
                </Link>
              </li>
              <li>
                <Link to="/faq" className="transition hover:text-cream-50">
                  FAQ &amp; Storage Care
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-200">
              Support &amp; Ops
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-cream-100/70">
              Orders ship within 1–2 business days across India. Daily Brew products are
              specialty food, not medicine.
            </p>
            <Link
              to="/admin/dashboard"
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-caramel-500/40 bg-espresso-800 px-4 py-2 text-xs font-semibold text-caramel-200 transition hover:border-caramel-500 hover:bg-espresso-700"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Internal Support Dashboard</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-cream-100/60 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Daily Brew Specialty Coffee. All rights reserved.</p>
          <div className="inline-flex items-center gap-2 font-mono">
            <span
              className={`h-2 w-2 rounded-full ${
                apiOnline ? "bg-emerald-400" : "bg-caramel-500"
              }`}
            />
            <span>{apiOnline ? "Express API Connected" : "Daily Brew Storefront"}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
