import { apiClient } from "./client";

export async function fetchActiveOffer(params = {}) {
  const { data } = await apiClient.get("/offers/active", { params });
  return data.data;
}

export async function fetchAllOffers(params = {}) {
  const { data } = await apiClient.get("/offers", { params });
  return data.data || [];
}
