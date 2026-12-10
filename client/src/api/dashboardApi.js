import { apiClient } from "./client";

export async function fetchAdminOverview() {
  const { data } = await apiClient.get("/dashboard/overview");
  return data.data;
}
