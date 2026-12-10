import { createContext, useContext, useMemo, useState } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (message) => {
    setToastMessage(message);
    window.clearTimeout(window.__dailyBrewToastTimer);
    window.__dailyBrewToastTimer = window.setTimeout(() => {
      setToastMessage("");
    }, 2600);
  };

  const addItem = (product, quantity = 1) => {
    if (!product?.slug) return;
    setItems((prev) => {
      const existing = prev.find((item) => item.slug === product.slug);
      if (existing) {
        return prev.map((item) =>
          item.slug === product.slug
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          slug: product.slug,
          productId: product.productId,
          name: product.name,
          packSize: product.packSize,
          price: product.price,
          mrp: product.mrp,
          imageKey: product.images?.[0]?.imageKey || product.imageKey,
          quantity,
        },
      ];
    });
    showToast(`Added ${quantity} × ${product.name} to your bag`);
  };

  const updateQuantity = (slug, delta) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.slug === slug
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (slug) => {
    setItems((prev) => prev.filter((item) => item.slug !== slug));
  };

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = {
    items,
    totalCount,
    subtotal,
    drawerOpen,
    setDrawerOpen,
    toastMessage,
    addItem,
    updateQuantity,
    removeItem,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
