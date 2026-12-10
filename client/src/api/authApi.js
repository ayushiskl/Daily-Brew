import { apiClient } from "./client";

export async function loginAccount({ email, password, expectedRole }) {
  const { data } = await apiClient.post("/auth/login", {
    email,
    password,
    expectedRole,
  });
  return data.data;
}

export async function registerAccount({ name, email, password, phone }) {
  const { data } = await apiClient.post("/auth/register", {
    name,
    email,
    password,
    phone,
  });
  return data.data;
}

export async function fetchCurrentUser() {
  const { data } = await apiClient.get("/auth/me");
  return data.data.user;
}

export async function fetchMyOrders() {
  const { data } = await apiClient.get("/auth/my-orders");
  return data.data;
}
