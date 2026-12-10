import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, BookOpen, RefreshCw, Search } from "lucide-react";
import { fetchKnowledgeBase } from "../api/aiApi";
import { StorefrontLayout } from "../components/storefront/StorefrontLayout";
import { Button } from "../components/ui/Button";

function formatTopicLabel(topic) {
  return topic
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function FaqPage() {
  const [entries, setEntries] = useState([]);
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState("all");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadKb = () => {
    setLoading(true);
    setError("");
    fetchKnowledgeBase()
      .then((data) => {
        setEntries(data?.entries || []);
        setTopics(data?.topics || []);
      })
      .catch((err) => {
        setError(
          err.message ||
            "Could not load the Daily Brew Knowledge Base. Make sure the Express and FastAPI services are running."
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadKb();
  }, []);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (selectedTopic !== "all" && entry.topic !== selectedTopic) return false;
      if (!q) return true;
      return (
        entry.text.toLowerCase().includes(q) ||
        entry.topic.toLowerCase().includes(q) ||
        entry.id.toLowerCase().includes(q)
      );
    });
  }, [entries, selectedTopic, query]);

  return (
    <StorefrontLayout>
      <section className="border-b border-beige-200 bg-cream-100/70 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-caramel-600">
            Brewing · Storage · Orders · Safety
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-espresso-900 sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-espresso-muted sm:text-base">
            Served live from Daily Brew&apos;s canonical Knowledge Base — the exact same grounded
            source powering Brew Buddy.
          </p>

          <div className="relative mt-6 max-w-xl">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-espresso-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search cold brew ratio, 2–6°C storage, caffeine, shipping, BREW15..."
              aria-label="Search FAQs"
              className="min-h-[46px] w-full rounded-full border border-beige-300 bg-white pl-11 pr-4 text-sm text-espresso-900 placeholder:text-espresso-muted/75 focus:border-caramel-500 focus:outline-none focus:ring-2 focus:ring-caramel-500/30"
            />
          </div>

          {topics.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedTopic("all")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  selectedTopic === "all"
                    ? "bg-espresso-900 text-cream-50"
                    : "border border-beige-300 bg-white text-espresso-800 hover:border-caramel-500"
                }`}
              >
                All Topics ({entries.length})
              </button>
              {topics.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    selectedTopic === topic
                      ? "bg-espresso-900 text-cream-50"
                      : "border border-beige-300 bg-white text-espresso-800 hover:border-caramel-500"
                  }`}
                >
                  {formatTopicLabel(topic)}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-panel border border-beige-200 bg-cream-100/70"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-card border border-status-danger/30 bg-status-dangerBg p-6 text-center">
            <AlertCircle className="mx-auto h-7 w-7 text-status-danger" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-xl font-semibold text-espresso-900">
              Unable to Load Knowledge Base
            </h2>
            <p className="mt-1.5 text-sm text-espresso-muted">{error}</p>
            <Button variant="primary" size="sm" onClick={loadKb} className="mt-5">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </Button>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="rounded-card border border-beige-200 bg-white p-10 text-center shadow-card">
            <BookOpen className="mx-auto h-7 w-7 text-caramel-500" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-xl font-semibold text-espresso-900">
              No Matching Entries Found
            </h2>
            <p className="mt-1 text-sm text-espresso-muted">
              Try clearing your search or switching back to All Topics.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setSelectedTopic("all");
              }}
              className="mt-4"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredEntries.map((entry) => (
              <article
                key={entry.id}
                className="flex flex-col rounded-panel border border-beige-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-caramel-600">
                    {formatTopicLabel(entry.topic)}
                  </span>
                  <span className="font-mono text-[11px] text-espresso-muted">
                    {entry.id}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-espresso-800">
                  {entry.text}
                </p>
              </article>
            ))}
          </div>
        )}

        <div className="mt-12 rounded-card border border-beige-200 bg-cream-100/80 p-6 text-center sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-espresso-900">
            Have a specific order or brewing question?
          </h2>
          <p className="mt-2 text-sm text-espresso-muted">
            Support staff can test Brew Buddy or look up orders directly inside the internal portal.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/products">
              <Button variant="primary" size="sm">
                Browse Coffee Collection
              </Button>
            </Link>
            <Link to="/admin/assistant">
              <Button variant="outline" size="sm">
                Open Brew Buddy Console
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </StorefrontLayout>
  );
}
