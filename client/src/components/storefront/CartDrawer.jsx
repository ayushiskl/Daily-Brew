import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { resolveCoffeeImage } from "../../assets/images";
import { formatINR } from "../../utils/formatters";
import { Button } from "../ui/Button";

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-espresso-950/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-cream-50 text-espresso-900 shadow-modal"
          >
            <div className="flex items-center justify-between border-b border-beige-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-caramel-600" aria-hidden="true" />
                <h2 className="font-serif text-xl font-semibold">
                  Your Brew Bag ({totalCount})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close bag"
                className="flex h-9 w-9 items-center justify-center rounded-full text-espresso-700 hover:bg-cream-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream-100 text-caramel-600">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-serif text-lg font-semibold">
                    Your bag is currently empty
                  </p>
                  <p className="mt-1 text-sm text-espresso-muted">
                    Explore our 16-hour Cold Brew packs and freshly roasted Arabica.
                  </p>
                  <Link
                    to="/products/classic-cold-brew"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-6"
                  >
                    <Button variant="primary" size="md">
                      Explore Classic Cold Brew
                    </Button>
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => (
                    <li
                      key={item.slug}
                      className="flex gap-3.5 rounded-panel border border-beige-200 bg-white p-3.5"
                    >
                      <img
                        src={resolveCoffeeImage(item.imageKey)}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-lg object-cover bg-cream-100"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/products/${item.slug}`}
                            onClick={() => setDrawerOpen(false)}
                            className="font-serif text-sm font-semibold text-espresso-900 hover:text-caramel-600"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.slug)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1 text-espresso-muted hover:text-status-danger"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="font-mono text-[11px] text-espresso-muted">
                          {item.packSize}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-lg border border-beige-200">
                            <button
                              type="button"
                              aria-label="Decrease item quantity"
                              onClick={() => updateQuantity(item.slug, -1)}
                              className="p-1.5 hover:bg-cream-100"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-2.5 font-mono text-xs font-semibold">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase item quantity"
                              onClick={() => updateQuantity(item.slug, 1)}
                              className="p-1.5 hover:bg-cream-100"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="font-mono text-sm font-bold text-espresso-900">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-beige-200 bg-white px-5 py-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-espresso-muted">Subtotal</span>
                  <span className="font-mono text-lg font-bold text-espresso-900">
                    {formatINR(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-espresso-muted">
                  Apply promo code <span className="font-mono font-semibold text-espresso-900">BREW15</span> at checkout when active.
                </p>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setDrawerOpen(false)}
                  className="mt-4 w-full"
                >
                  Continue Exploring
                </Button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
