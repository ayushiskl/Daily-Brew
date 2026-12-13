import { Fragment, useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock,
  Cpu,
  Info,
  Play,
  RefreshCw,
} from "lucide-react";
import { fetchAiEvaluation, triggerAiEvaluation } from "../../api/aiApi";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { MetricCard } from "../../components/admin/MetricCard";
import { ComparisonBarChart } from "../../components/admin/ComparisonBarChart";
import { StatusBadge } from "../../components/admin/StatusBadge";
import { EmptyState } from "../../components/admin/EmptyState";
import { LoadingSkeleton } from "../../components/admin/LoadingSkeleton";
import { Button } from "../../components/ui/Button";

function fmtMetric(value, suffix = "", fallback = "Unavailable") {
  if (value === null || value === undefined) return fallback;
  return `${value}${suffix}`;
}

export function AdminEvaluationPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const [expandedRow, setExpandedRow] = useState(null);

  const loadEvaluation = () => {
    setLoading(true);
    setError("");
    fetchAiEvaluation()
      .then((data) => setReport(data))
      .catch((err) => {
        setReport(null);
        setError(err.message || "Could not load evaluation results right now.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvaluation();
  }, []);

  const handleRunEvaluation = async () => {
    setRunning(true);
    setError("");
    try {
      const updated = await triggerAiEvaluation();
      setReport(updated);
    } catch (err) {
      setError(
        err.message ||
          "Failed to run benchmark. Please check that the assistant service is available."
      );
    } finally {
      setRunning(false);
    }
  };

  const comparison = report?.comparison;
  const baseline = comparison?.baseline;
  const optimized = comparison?.optimized;
  const deltas = comparison?.deltas;
  const perQuestion = report?.perQuestion || [];

  const llmCallsChartItems =
    baseline && optimized
      ? [
          {
            label: "Baseline (Naive Whole KB)",
            value: baseline.llm_calls,
            formattedValue: `${baseline.llm_calls} / ${baseline.total_questions} calls`,
            barClassName: "bg-espresso-700",
          },
          {
            label: "Optimized Brew Buddy",
            value: optimized.llm_calls,
            formattedValue: `${optimized.llm_calls} / ${optimized.total_questions} calls (${optimized.llm_skipped_calls} skipped)`,
            barClassName: "bg-caramel-500",
          },
        ]
      : [];

  const tokenChartItems =
    baseline?.avg_input_tokens !== null &&
    baseline?.avg_input_tokens !== undefined &&
    optimized?.avg_input_tokens !== null &&
    optimized?.avg_input_tokens !== undefined
      ? [
          {
            label: "Baseline Avg Input Tokens",
            value: baseline.avg_input_tokens,
            formattedValue: `${baseline.avg_input_tokens} tokens`,
            barClassName: "bg-espresso-700",
          },
          {
            label: "Optimized Avg Input Tokens",
            value: optimized.avg_input_tokens,
            formattedValue: `${optimized.avg_input_tokens} tokens`,
            barClassName: "bg-status-success",
          },
        ]
      : [];

  const costChartItems =
    baseline?.cost_per_1000_questions_inr !== null &&
    baseline?.cost_per_1000_questions_inr !== undefined &&
    optimized?.cost_per_1000_questions_inr !== null &&
    optimized?.cost_per_1000_questions_inr !== undefined
      ? [
          {
            label: "Baseline Est. Cost / 1,000 Qs",
            value: baseline.cost_per_1000_questions_inr,
            formattedValue: `₹${baseline.cost_per_1000_questions_inr}`,
            barClassName: "bg-espresso-700",
          },
          {
            label: "Optimized Est. Cost / 1,000 Qs",
            value: optimized.cost_per_1000_questions_inr,
            formattedValue: `₹${optimized.cost_per_1000_questions_inr}`,
            barClassName: "bg-status-success",
          },
        ]
      : [];

  return (
    <AdminLayout
      title="AI Evaluation Dashboard"
      subtitle="Baseline vs. Optimized Brew Buddy cost, token efficiency, and response quality"
    >
      {/* Controls & Transparency Banner */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-espresso-muted">
          {comparison?.executed_at ? (
            <span>
              Last benchmark run:{" "}
              <strong className="font-mono text-espresso-900">
                {new Date(comparison.executed_at).toLocaleString("en-IN")}
              </strong>{" "}
              · KB Hash:{" "}
              <code className="font-mono text-espresso-900">
                {comparison.kb_version_hash}
              </code>{" "}
              ({comparison.kb_entry_count} entries)
            </span>
          ) : (
            <span>No saved evaluation run found yet.</span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button variant="ghost" size="sm" onClick={loadEvaluation} loading={loading}>
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleRunEvaluation}
            loading={running}
          >
            <Play className="h-3.5 w-3.5" />
            <span>Re-run 15-Question Benchmark</span>
          </Button>
        </div>
      </div>

      {/* Explicit Measurement Provenance Legend */}
      <div className="mb-5 rounded-panel border border-sky-200 bg-status-infoBg px-4 py-3 text-xs text-status-info">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div className="space-y-1">
            <p>
              <strong>Measurement Transparency:</strong>{" "}
              <span className="font-semibold">Token counts &amp; latency</span> come directly from
              provider response usage metadata (or <code>0</code> when skipped deterministically).{" "}
              <span className="font-semibold">Cost per 1,000 questions (₹)</span> is calculated
              from configurable model USD/1M pricing × USD→INR rate.{" "}
              <span className="font-semibold">Good answers (out of 15)</span> require explicit{" "}
              <em>manual human review</em> against <code>eval/expected.md</code> — never auto-declared.
            </p>
          </div>
        </div>
      </div>

      {comparison &&
        (!baseline?.measurements_complete || !optimized?.measurements_complete) && (
          <div className="mb-5 flex items-start gap-2.5 rounded-panel border border-amber-300 bg-status-warningBg px-4 py-3 text-xs text-status-warning">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <strong>Incomplete Provider Measurements:</strong>{" "}
              Baseline missing: <strong>{baseline?.missing_measurements_count ?? 0}/15</strong> ·
              Optimized missing: <strong>{optimized?.missing_measurements_count ?? 0}/15</strong>.
              Click <em>Re-run 15-Question Benchmark</em> to populate live token counts, latency,
              and cost savings.
            </div>
          </div>
        )}

      {error && (
        <div className="mb-5">
          <EmptyState
            tone="error"
            title="Evaluation Request Error"
            description={error}
            actionLabel="Retry"
            onAction={loadEvaluation}
          />
        </div>
      )}

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : !comparison ? (
        <EmptyState
          icon={BarChart3}
          title="No Benchmark Results Saved"
          description="Click 'Re-run 15-Question Benchmark' to execute baseline.py and optimized.py."
          actionLabel="Run Benchmark Now"
          onAction={handleRunEvaluation}
        />
      ) : (
        <>
          {/* Headline KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Baseline Avg Input Tokens"
              value={fmtMetric(baseline?.avg_input_tokens, " tok", "—")}
              subtext={`Total prompt tokens: ${fmtMetric(baseline?.total_input_tokens, "", "—")}`}
              icon={Cpu}
            />
            <MetricCard
              label="Optimized Avg Input Tokens"
              value={fmtMetric(optimized?.avg_input_tokens, " tok", "—")}
              subtext={
                deltas?.input_token_reduction_pct !== null &&
                deltas?.input_token_reduction_pct !== undefined
                  ? `-${deltas.input_token_reduction_pct}% fewer prompt tokens`
                  : "Awaiting benchmark run"
              }
              icon={Cpu}
              tone={deltas?.input_token_reduction_pct ? "success" : "default"}
            />
            <MetricCard
              label="Cost Savings / 1,000 Qs"
              value={
                deltas?.cost_reduction_pct !== null &&
                deltas?.cost_reduction_pct !== undefined
                  ? `-${deltas.cost_reduction_pct}%`
                  : "—"
              }
              subtext={
                baseline?.cost_per_1000_questions_inr !== null &&
                baseline?.cost_per_1000_questions_inr !== undefined &&
                optimized?.cost_per_1000_questions_inr !== null &&
                optimized?.cost_per_1000_questions_inr !== undefined
                  ? `Baseline ₹${baseline.cost_per_1000_questions_inr} → Opt ₹${optimized.cost_per_1000_questions_inr}`
                  : "Awaiting benchmark run"
              }
              icon={BarChart3}
              tone="accent"
            />
            <MetricCard
              label="LLM Calls Avoided"
              value={`${deltas?.llm_calls_avoided ?? 0} / ${baseline?.total_questions ?? 15}`}
              subtext={`Baseline: ${baseline?.llm_calls} calls → Optimized: ${optimized?.llm_calls} calls`}
              icon={CheckCircle2}
              tone="success"
            />
          </div>

          {/* Official 6-Column Assignment Comparison Table */}
          <div className="mt-6 overflow-hidden rounded-panel border border-beige-200 bg-white shadow-sm">
            <div className="border-b border-beige-200 px-5 py-4">
              <h2 className="font-serif text-lg font-semibold text-espresso-900">
                Baseline vs. Optimized Comparison Table
              </h2>
              <p className="mt-0.5 font-mono text-[11px] text-espresso-muted">
                {comparison.cost_formula}
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-beige-200 text-left text-sm">
                <thead className="bg-cream-100/80 text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
                  <tr>
                    <th className="px-4 py-3">Version</th>
                    <th className="px-4 py-3">Avg Input Tokens (Actual)</th>
                    <th className="px-4 py-3">Avg Output Tokens (Actual)</th>
                    <th className="px-4 py-3">Est. Cost / 1,000 Qs (₹)</th>
                    <th className="px-4 py-3">Avg Latency (s)</th>
                    <th className="px-4 py-3">LLM Calls</th>
                    <th className="px-4 py-3">Good Answers / 15 (Manual)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige-200 font-mono text-xs">
                  <tr>
                    <td className="px-4 py-3.5 font-sans font-semibold text-espresso-900">
                      Baseline (Whole KB)
                    </td>
                    <td className="px-4 py-3.5">{fmtMetric(baseline?.avg_input_tokens)}</td>
                    <td className="px-4 py-3.5">{fmtMetric(baseline?.avg_output_tokens)}</td>
                    <td className="px-4 py-3.5">
                      {baseline?.cost_per_1000_questions_inr !== null &&
                      baseline?.cost_per_1000_questions_inr !== undefined
                        ? `₹${baseline.cost_per_1000_questions_inr}`
                        : "Unavailable"}
                    </td>
                    <td className="px-4 py-3.5">{fmtMetric(baseline?.avg_latency_s, "s")}</td>
                    <td className="px-4 py-3.5">{baseline?.llm_calls}</td>
                    <td className="px-4 py-3.5">
                      {baseline?.good_answers_out_of_15 !== null &&
                      baseline?.good_answers_out_of_15 !== undefined ? (
                        `${baseline.good_answers_out_of_15} / 15`
                      ) : (
                        <StatusBadge tone="warning">Pending Human Review</StatusBadge>
                      )}
                    </td>
                  </tr>
                  <tr className="bg-cream-50/70">
                    <td className="px-4 py-3.5 font-sans font-semibold text-espresso-900">
                      Optimized Brew Buddy
                    </td>
                    <td className="px-4 py-3.5">{fmtMetric(optimized?.avg_input_tokens)}</td>
                    <td className="px-4 py-3.5">{fmtMetric(optimized?.avg_output_tokens)}</td>
                    <td className="px-4 py-3.5">
                      {optimized?.cost_per_1000_questions_inr !== null &&
                      optimized?.cost_per_1000_questions_inr !== undefined
                        ? `₹${optimized.cost_per_1000_questions_inr}`
                        : "Unavailable"}
                    </td>
                    <td className="px-4 py-3.5">{fmtMetric(optimized?.avg_latency_s, "s")}</td>
                    <td className="px-4 py-3.5">
                      {optimized?.llm_calls}{" "}
                      <span className="text-status-success">
                        (-{deltas?.llm_calls_avoided ?? 0})
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {optimized?.good_answers_out_of_15 !== null &&
                      optimized?.good_answers_out_of_15 !== undefined ? (
                        `${optimized.good_answers_out_of_15} / 15`
                      ) : (
                        <StatusBadge tone="warning">Pending Human Review</StatusBadge>
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Comparison Charts */}
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            <ComparisonBarChart
              title="LLM Calls Made (15 Questions)"
              subtitle="Verified deterministic rule skipping"
              items={llmCallsChartItems}
            />
            <ComparisonBarChart
              title="Average Input Tokens"
              subtitle="Actual prompt token usage per question"
              items={tokenChartItems}
              emptyMessage="Run the 15-question benchmark to view token comparison."
            />
            <ComparisonBarChart
              title="Estimated Cost per 1,000 Qs (₹)"
              subtitle="Calculated from real token counts"
              items={costChartItems}
              emptyMessage="Run the 15-question benchmark to view cost comparison."
            />
          </div>

          {/* Per-Question 15-Row Audit Table */}
          <div className="mt-6 overflow-hidden rounded-panel border border-beige-200 bg-white shadow-sm">
            <div className="border-b border-beige-200 px-5 py-4">
              <h2 className="font-serif text-lg font-semibold text-espresso-900">
                Per-Question Evaluation Audit ({perQuestion.length} Questions)
              </h2>
              <p className="mt-0.5 text-xs text-espresso-muted">
                Click any row to compare expected criteria, baseline output, and optimized output side-by-side.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-beige-200 text-left text-xs">
                <thead className="bg-cream-100/75 text-[11px] font-semibold uppercase tracking-wider text-espresso-muted">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Question</th>
                    <th className="px-4 py-3">Optimized Route &amp; KB IDs</th>
                    <th className="px-4 py-3">Baseline Tokens</th>
                    <th className="px-4 py-3">Optimized Tokens</th>
                    <th className="px-4 py-3">Latency (Opt)</th>
                    <th className="px-4 py-3">Human Grade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige-200">
                  {perQuestion.map((item) => {
                    const isOpen = expandedRow === item.index;
                    const opt = item.optimized;
                    const base = item.baseline;

                    return (
                      <Fragment key={item.index}>
                        <tr
                          onClick={() => setExpandedRow(isOpen ? null : item.index)}
                          className="cursor-pointer transition hover:bg-cream-50"
                        >
                          <td className="px-4 py-3 font-mono font-bold text-espresso-muted">
                            Q{item.index}
                          </td>
                          <td className="max-w-sm px-4 py-3 font-medium text-espresso-900">
                            {item.question}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1">
                              {opt && !opt.llm_called ? (
                                <StatusBadge tone="info">No LLM Call</StatusBadge>
                              ) : (
                                <StatusBadge tone="ai">
                                  {opt?.model || "LLM"}
                                </StatusBadge>
                              )}
                              {opt?.retrieved_kb_ids?.map((id) => (
                                <span
                                  key={id}
                                  className="rounded bg-cream-100 px-1.5 py-0.5 font-mono text-[10px] text-espresso-800"
                                >
                                  {id}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {base?.input_tokens ?? "N/A"} / {base?.output_tokens ?? "N/A"}
                          </td>
                          <td className="px-4 py-3 font-mono">
                            {opt?.input_tokens ?? "N/A"} / {opt?.output_tokens ?? "N/A"}
                          </td>
                          <td className="px-4 py-3 font-mono">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 text-caramel-600" />
                              {opt?.latency_s ?? "—"}s
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge tone="muted">Manual Review</StatusBadge>
                          </td>
                        </tr>
                        {isOpen && (
                          <tr className="bg-cream-50/90">
                            <td colSpan={7} className="px-5 py-4">
                              <div className="space-y-3 text-xs">
                                {item.expectedCriterion && (
                                  <div className="rounded-lg border border-beige-200 bg-white p-3">
                                    <p className="font-semibold uppercase tracking-wider text-caramel-600 text-[10px]">
                                      Expected Criterion (eval/expected.md)
                                    </p>
                                    <p className="mt-1 text-espresso-800">
                                      {item.expectedCriterion}
                                    </p>
                                  </div>
                                )}
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                  <div className="rounded-lg border border-beige-200 bg-white p-3">
                                    <p className="font-semibold text-espresso-900">
                                      Baseline Output ({base?.provider_status})
                                    </p>
                                    <p className="mt-1 whitespace-pre-line text-espresso-muted">
                                      {base?.answer || base?.error || "No response recorded."}
                                    </p>
                                  </div>
                                  <div className="rounded-lg border border-beige-200 bg-white p-3">
                                    <p className="font-semibold text-espresso-900">
                                      Optimized Output ({opt?.provider_status})
                                    </p>
                                    <p className="mt-1 whitespace-pre-line text-espresso-muted">
                                      {opt?.answer || opt?.error || "No response recorded."}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AdminLayout>
  );
}
