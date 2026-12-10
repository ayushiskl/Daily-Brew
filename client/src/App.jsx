import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { CartProvider } from "./context/CartContext";
import { HomePage } from "./pages/HomePage";
import { ProductListPage } from "./pages/ProductListPage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import { OffersPage } from "./pages/OffersPage";
import { AboutPage } from "./pages/AboutPage";
import { FaqPage } from "./pages/FaqPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminAssistantPage } from "./pages/admin/AdminAssistantPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminTicketsPage } from "./pages/admin/AdminTicketsPage";
import { AdminEvaluationPage } from "./pages/admin/AdminEvaluationPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <BrowserRouter>
          <Routes>
            {/* Storefront Experience (6 Screens) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/:slug" element={<ProductDetailsPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/faq" element={<FaqPage />} />

            {/* Internal AI-Powered Support Dashboard (6 Screens) */}
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/assistant" element={<AdminAssistantPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
            <Route path="/admin/tickets" element={<AdminTicketsPage />} />
            <Route path="/admin/evaluation" element={<AdminEvaluationPage />} />
            <Route path="/admin/products" element={<AdminProductsPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  );
}
