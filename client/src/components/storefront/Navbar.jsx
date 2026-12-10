import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Coffee, Menu, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { useCart } from "../../context/CartContext";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop All", to: "/products" },
  { label: "Classic Cold Brew", to: "/products/classic-cold-brew" },
  { label: "Hazelnut Cold Brew", to: "/products/hazelnut-cold-brew" },
  { label: "Offers", to: "/offers" },
  { label: "About", to: "/about" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const { totalCount, setDrawerOpen: setCartOpen } = useCart();
  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.hash]);

  const overDarkHero = isHome && !scrolled && !drawerOpen;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        overDarkHero
          ? "bg-espresso-950/65 text-cream-50 backdrop-blur-md border-b border-white/10"
          : "bg-cream-50/95 text-espresso-900 backdrop-blur-md border-b border-beige-200 shadow-sm"
      }`}
    >
      <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 rounded-md"
        >
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
              overDarkHero
                ? "border-caramel-500/60 bg-espresso-900 text-caramel-200"
                : "border-beige-300 bg-espresso-900 text-caramel-200"
            }`}
          >
            <Coffee className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-xl font-bold leading-none tracking-tight">
              Daily Brew
            </span>
            <span
              className={`mt-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                overDarkHero ? "text-caramel-200/90" : "text-caramel-600"
              }`}
            >
              Small-Batch Craft
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          {NAV_LINKS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`text-sm font-medium transition-colors ${
                  overDarkHero
                    ? isActive
                      ? "text-caramel-200"
                      : "text-cream-100/90 hover:text-caramel-200"
                    : isActive
                    ? "text-caramel-600 font-semibold"
                    : "text-espresso-700 hover:text-caramel-600"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/admin"
            className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold tracking-wide transition sm:inline-flex ${
              overDarkHero
                ? "border-cream-100/30 text-cream-50 hover:border-caramel-500 hover:bg-espresso-800/80"
                : "border-beige-300 text-espresso-800 hover:border-espresso-900 hover:bg-cream-100"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
            <span>Support Portal</span>
          </Link>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open shopping bag with ${totalCount} items`}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
              overDarkHero
                ? "border-white/20 bg-white/10 text-cream-50 hover:bg-white/20"
                : "border-beige-300 bg-white text-espresso-900 hover:border-caramel-500"
            }`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {totalCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-caramel-500 px-1 font-mono text-[11px] font-bold text-espresso-950">
                {totalCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition lg:hidden ${
              overDarkHero
                ? "border-white/25 text-cream-50 hover:bg-white/10"
                : "border-beige-300 text-espresso-900 hover:bg-cream-100"
            }`}
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-espresso-800 bg-espresso-900 text-cream-50 lg:hidden"
          >
            <nav className="flex flex-col px-4 py-4">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[48px] items-center justify-between border-b border-espresso-800/80 text-[15px] font-medium text-cream-100 transition hover:text-caramel-200"
                >
                  <span>{item.label}</span>
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setDrawerOpen(false)}
                className="mt-4 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[10px] bg-caramel-500 px-4 text-sm font-semibold text-espresso-950"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Internal Support Portal</span>
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
