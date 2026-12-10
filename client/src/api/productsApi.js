import { apiClient } from "./client";

export async function fetchProducts(params = {}) {
  const { data } = await apiClient.get("/products", { params });
  return data.data || [];
}

export async function fetchProductBySlug(slug) {
  const { data } = await apiClient.get(`/products/${encodeURIComponent(slug)}`);
  return data.data;
}
