import { useEffect, useState } from "react";
import { checkServerHealth } from "../../api/client";
import { useCart } from "../../context/CartContext";
import { OfferBanner } from "./OfferBanner";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";

export function StorefrontLayout({ children }) {
  const { toastMessage } = useCart();
  const [apiOnline, setApiOnline] = useState(false);

  useEffect(() => {
    let active = true;
    checkServerHealth()
      .then(() => {
        if (active) setApiOnline(true);
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-coffee-paper text-espresso-900">
      <OfferBanner />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer apiOnline={apiOnline} />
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
