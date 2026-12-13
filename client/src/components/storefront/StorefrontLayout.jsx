import { useLocation } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { OfferBanner } from "./OfferBanner";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";

export function StorefrontLayout({ children }) {
  const { toastMessage } = useCart();
  const location = useLocation();
  const isLandingPage = location.pathname === "/";

  return (
    <div className="flex min-h-screen flex-col bg-coffee-paper text-espresso-900">
      {!isLandingPage && <OfferBanner />}
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <CartDrawer />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-full border border-caramel-500/40 bg-espresso-900 px-5 py-3 text-xs sm:text-sm font-medium text-cream-50 shadow-modal"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
