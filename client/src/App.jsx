import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { CartProvider } from "./context/CartContext";
import { HomePage } from "./pages/HomePage";
import { ProductListPage } from "./pages/ProductListPage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import { OffersPage } from "./pages/OffersPage";
import { PlaceholderPage } from "./pages/PlaceholderPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/:slug" element={<ProductDetailsPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route
              path="/about"
              element={
                <PlaceholderPage
                  eyebrow="Daily Brew Roastery"
                  title="About Daily Brew"
                  description="Crafted in small batches in Bengaluru using single-estate Chikmagalur 100% Arabica beans steeped cold for 16 hours."
                />
              }
            />
            <Route
              path="/faq"
              element={
                <PlaceholderPage
                  eyebrow="Knowledge Base"
                  title="Frequently Asked Questions"
                  description="Brewing, storage, caffeine, and shipping answers powered by Daily Brew's Knowledge Base and Brew Buddy AI (Part B)."
                />
              }
            />
            <Route
              path="/admin/*"
              element={
                <PlaceholderPage
                  eyebrow="Parts B & C · Internal Support Console"
                  title="AI-Powered Support Dashboard"
                  description="Brew Buddy AI Assistant, Baseline-vs-Optimized Evaluation, Order Search (1,000+ orders), Anomaly Flags, and Editable Support Ticket Replies will be implemented in Parts B & C."
                />
              }
            />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  );
}
