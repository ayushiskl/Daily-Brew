import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export const AUTH_TOKEN_KEY = "daily_brew_auth_token";

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedError = {
      status: error.response?.status || 0,
      code: error.response?.data?.error?.code || "NETWORK_ERROR",
      message:
        error.response?.data?.error?.message ||
        "Unable to reach Daily Brew services right now.",
    };
    return Promise.reject(normalizedError);
  }
);

export async function checkServerHealth() {
  const { data } = await apiClient.get("/health");
  return data;
}
