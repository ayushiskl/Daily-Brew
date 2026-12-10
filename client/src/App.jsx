import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { ProductListPage } from "./pages/ProductListPage";
import { ProductDetailsPage } from "./pages/ProductDetailsPage";
import { OffersPage } from "./pages/OffersPage";
import { AboutPage } from "./pages/AboutPage";
import { FaqPage } from "./pages/FaqPage";
import { LoginPage } from "./pages/LoginPage";
import { CustomerAccountPage } from "./pages/CustomerAccountPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminAssistantPage } from "./pages/admin/AdminAssistantPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminTicketsPage } from "./pages/admin/AdminTicketsPage";
import { AdminEvaluationPage } from "./pages/admin/AdminEvaluationPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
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

              {/* Dual-Role Authentication & Customer Account */}
              <Route path="/login" element={<LoginPage defaultRole="customer" />} />
              <Route path="/admin/login" element={<LoginPage defaultRole="admin" />} />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <CustomerAccountPage />
                  </ProtectedRoute>
                }
              />

              {/* Internal AI-Powered Support Dashboard (Admin Protected — 6 Screens) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <Navigate to="/admin/dashboard" replace />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/assistant"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminAssistantPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminOrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/tickets"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminTicketsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/evaluation"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminEvaluationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute requiredRole="admin">
                    <AdminProductsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
