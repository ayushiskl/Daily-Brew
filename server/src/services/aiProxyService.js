import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env } from "../config/env.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AI_RESULTS_DIR = path.resolve(__dirname, "../../../ai-service/results");
const AI_EVAL_DIR = path.resolve(__dirname, "../../../ai-service/eval");

async function callAiService(endpoint, { method = "GET", body, timeoutMs = 15000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const url = `${env.AI_SERVICE_URL.replace(/\/$/, "")}${endpoint}`;

  try {
    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Service-Key": env.INTERNAL_SERVICE_KEY,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const err = new Error(
        data?.error?.message ||
          data?.detail ||
          `AI service responded with HTTP ${response.status}.`
      );
      err.statusCode = response.status >= 500 ? 502 : response.status;
      err.code = data?.error?.code || "AI_SERVICE_ERROR";
      throw err;
    }

    return data;
  } catch (err) {
    if (err.name === "AbortError") {
      const timeoutErr = new Error("Brew Buddy AI service timed out. Please retry.");
      timeoutErr.statusCode = 504;
      timeoutErr.code = "AI_SERVICE_TIMEOUT";
      throw timeoutErr;
    }
    if (err.statusCode) throw err;

    const unavailableErr = new Error(
      "Brew Buddy AI service is currently unreachable. Ensure the Python FastAPI service is running on port 8000."
    );
    unavailableErr.statusCode = 503;
    unavailableErr.code = "AI_SERVICE_UNAVAILABLE";
    throw unavailableErr;
  } finally {
    clearTimeout(timer);
  }
}

export async function proxyChat({ question, mode = "optimized" }) {
  return callAiService("/api/v1/chat", {
    method: "POST",
    body: { question, mode },
    timeoutMs: 25000,
  });
}

export async function proxyKnowledgeBase() {
  return callAiService("/api/v1/knowledge-base", {
    method: "GET",
    timeoutMs: 8000,
  });
}

export async function proxyMetrics() {
  return callAiService("/api/v1/metrics", {
    method: "GET",
    timeoutMs: 8000,
  });
}

export async function proxyRunEvaluation() {
  return callAiService("/api/v1/evaluate", {
    method: "POST",
    body: { save_results: true },
    timeoutMs: 120000,
  });
}

async function readJsonIfExists(filePath) {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function readExpectedCriteria() {
  try {
    const raw = await fs.readFile(path.join(AI_EVAL_DIR, "expected.md"), "utf-8");
    return raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => /^\d+\.\s+/.test(l));
  } catch {
    return [];
  }
}

/**
 * Loads authentic persisted benchmark outputs (comparison.json, baseline.json,
 * optimized.json, expected.md) plus live FastAPI metrics if reachable.
 * Never invents placeholder benchmark numbers.
 */
export async function getEvaluationReport() {
  const [comparison, baselineRows, optimizedRows, expectedCriteria, liveMetrics] =
    await Promise.all([
      readJsonIfExists(path.join(AI_RESULTS_DIR, "comparison.json")),
      readJsonIfExists(path.join(AI_RESULTS_DIR, "baseline.json")),
      readJsonIfExists(path.join(AI_RESULTS_DIR, "optimized.json")),
      readExpectedCriteria(),
      proxyMetrics().catch(() => null),
    ]);

  const effectiveComparison = liveMetrics?.latest_benchmark || comparison || null;

  const perQuestion = [];
  const count = Math.max(
    Array.isArray(baselineRows) ? baselineRows.length : 0,
    Array.isArray(optimizedRows) ? optimizedRows.length : 0
  );

  for (let i = 0; i < count; i += 1) {
    const b = baselineRows?.[i] || null;
    const o = optimizedRows?.[i] || null;
    perQuestion.push({
      index: i + 1,
      question: o?.question || b?.question || "",
      expectedCriterion: expectedCriteria[i] || "",
      baseline: b,
      optimized: o,
      humanScoreBaseline: null,
      humanScoreOptimized: null,
    });
  }

  return {
    comparison: effectiveComparison,
    perQuestion,
    runtimeStats: liveMetrics?.runtime_stats || null,
    aiServiceReachable: Boolean(liveMetrics),
  };
}
