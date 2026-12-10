import { apiClient } from "./client";

export async function searchOrders(params) {
  const { data } = await apiClient.get("/orders/search", { params });
  return data;
}

export async function fetchOrders(params = {}) {
  const { data } = await apiClient.get("/orders", { params });
  return data;
}

export async function fetchDelayedOrders(params = {}) {
  const { data } = await apiClient.get("/orders/flagged/delayed", { params });
  return data;
}
