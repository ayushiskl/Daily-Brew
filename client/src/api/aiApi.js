import { apiClient } from "./client";

export async function sendBrewBuddyMessage({ question, mode = "optimized" }) {
  const { data } = await apiClient.post("/ai/chat", { question, mode });
  return data.data;
}

export async function fetchKnowledgeBase() {
  const { data } = await apiClient.get("/ai/knowledge-base");
  return data.data;
}

export async function fetchAiEvaluation() {
  const { data } = await apiClient.get("/ai/evaluation");
  return data.data;
}

export async function triggerAiEvaluation() {
  const { data } = await apiClient.post("/ai/evaluate", {}, { timeout: 120000 });
  return data.data;
}
