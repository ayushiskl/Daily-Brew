import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Coffee, LogOut, Menu, ShieldCheck, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";

const NAV_LINKS = [
  { label: "Home", to: "/" },
  { label: "Shop All", to: "/products" },
  { label: "Classic Cold Brew", to: "/products/classic-cold-brew" },
  { label: "Offers", to: "/offers" },
  { label: "About", to: "/about" },
  { label: "FAQ", to: "/faq" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { totalCount, setDrawerOpen: setCartOpen } = useCart();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const isHome = location.pathname === "/";

  const handleLogout = () => {
    logout();
    setDrawerOpen(false);
    navigate("/");
  };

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

        <div className="flex items-center gap-2 sm:gap-2.5">
          {isAuthenticated && user ? (
            <>
              {isAdmin ? (
                <Link
                  to="/admin/dashboard"
                  className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold tracking-wide transition sm:inline-flex ${
                    overDarkHero
                      ? "border-caramel-400/70 bg-espresso-800/90 text-caramel-200 hover:bg-espresso-800"
                      : "border-espresso-900 bg-espresso-900 text-cream-50 hover:bg-espresso-800"
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-caramel-400" aria-hidden="true" />
                  <span>Admin Portal</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/account"
                    className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold tracking-wide transition sm:inline-flex ${
                      overDarkHero
                        ? "border-caramel-400/60 bg-white/10 text-cream-50 hover:bg-white/20"
                        : "border-beige-300 bg-white text-espresso-900 hover:border-caramel-500"
                    }`}
                  >
                    <User className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
                    <span className="max-w-[110px] truncate">{user.name}</span>
                  </Link>
                  <Link
                    to="/login?role=admin"
                    className={`hidden items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold tracking-wide transition md:inline-flex ${
                      overDarkHero
                        ? "border-cream-100/25 text-cream-100/90 hover:border-caramel-500"
                        : "border-beige-300 text-espresso-700 hover:border-espresso-900"
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
                    <span>Admin</span>
                  </Link>
                </>
              )}

              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className={`hidden h-9 w-9 items-center justify-center rounded-full border transition sm:inline-flex ${
                  overDarkHero
                    ? "border-white/20 text-cream-100 hover:bg-white/15"
                    : "border-beige-300 text-espresso-700 hover:border-red-300 hover:text-red-700"
                }`}
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login?role=customer"
                className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold tracking-wide transition sm:inline-flex ${
                  overDarkHero
                    ? "border-caramel-400/70 bg-caramel-500 text-espresso-950 hover:bg-caramel-400"
                    : "border-caramel-500 bg-caramel-500 text-espresso-950 hover:bg-caramel-400"
                }`}
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Customer Login</span>
              </Link>

              <Link
                to="/login?role=admin"
                className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold tracking-wide transition sm:inline-flex ${
                  overDarkHero
                    ? "border-cream-100/30 text-cream-50 hover:border-caramel-500 hover:bg-espresso-800/80"
                    : "border-beige-300 text-espresso-800 hover:border-espresso-900 hover:bg-cream-100"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-caramel-500" aria-hidden="true" />
                <span>Admin Login</span>
              </Link>
            </>
          )}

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
              {isAuthenticated && user ? (
                <div className="mt-4 space-y-2.5">
                  <Link
                    to={isAdmin ? "/admin/dashboard" : "/account"}
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[10px] bg-caramel-500 px-4 text-sm font-semibold text-espresso-950"
                  >
                    {isAdmin ? (
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <User className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {isAdmin ? "Open Admin Support Portal" : `${user.name} · My Orders`}
                    </span>
                  </Link>
                  {!isAdmin && (
                    <Link
                      to="/login?role=admin"
                      onClick={() => setDrawerOpen(false)}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-caramel-500/40 px-4 text-sm font-semibold text-caramel-200"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Switch to Admin Login</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-white/15 px-4 text-sm font-semibold text-cream-100"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/login?role=customer"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[10px] bg-caramel-500 px-3 text-xs font-semibold text-espresso-950"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>Customer Login</span>
                  </Link>
                  <Link
                    to="/login?role=admin"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-[10px] border border-caramel-500/50 bg-espresso-800 px-3 text-xs font-semibold text-cream-50"
                  >
                    <ShieldCheck className="h-4 w-4 text-caramel-300" aria-hidden="true" />
                    <span>Admin Login</span>
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
