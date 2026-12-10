import { apiClient } from "./client";

export async function fetchTickets(params = {}) {
  const { data } = await apiClient.get("/tickets", { params });
  return data;
}

export async function fetchTicketById(ticketId) {
  const { data } = await apiClient.get(`/tickets/${encodeURIComponent(ticketId)}`);
  return data.data;
}

export async function logSimulatedTicketReply(
  ticketId,
  { replyText, sentBy = "Support Agent", resolve = false }
) {
  const { data } = await apiClient.post(
    `/tickets/${encodeURIComponent(ticketId)}/reply`,
    { replyText, sentBy, resolve }
  );
  return data.data;
}
