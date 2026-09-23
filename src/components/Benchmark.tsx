"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { evaluate } from "@/lib/evaluation";
import { EMPTY_FILTERS, retrieve } from "@/lib/retrieval";
import type { CatalogRecord, FilterState, QueryFixture, RetrievalMethod, SearchState } from "@/lib/types";

type BenchmarkProps = { catalog: CatalogRecord[]; queries: QueryFixture[]; initialState: SearchState };

const methodCopy: Record<RetrievalMethod, { label: string; detail: string }> = {
  keyword: { label: "Keyword", detail: "BM25 over name, description, and structured attributes." },
  semantic: { label: "Semantic", detail: "Cosine similarity over a checked-in semantic tag representation." },
  hybrid: { label: "Hybrid", detail: "Normalized BM25 + semantic similarity, blended by the visible weight." },
};

function formatScore(value: number): string { return `${Math.round(value * 100)}%`; }

export default function Benchmark({ catalog, queries, initialState }: BenchmarkProps) {
  const [state, setState] = useState<SearchState>(initialState);
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const query = queries.find((item) => item.id === state.queryId) ?? queries[0];
  const output = useMemo(() => {
    try {
      const results = retrieve(query, catalog, state.method, state.filters, state.semanticWeight);
      return { results, metrics: evaluate(results), error: null };
    } catch (cause) {
      return { results: [], metrics: evaluate([]), error: cause instanceof Error ? cause.message : "The fixture could not be evaluated." };
    }
  }, [catalog, query, state.filters, state.method, state.semanticWeight]);

  useEffect(() => {
    const started = performance.now();
    retrieve(query, catalog, state.method, state.filters, state.semanticWeight);
    const ended = performance.now();
    // This is intentionally measured in an effect: it is a local browser observation, not render data.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setElapsedMs(Math.max(ended - started, 0.01));
  }, [catalog, query, state.filters, state.method, state.semanticWeight]);

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("q", state.queryId);
    url.searchParams.set("m", state.method);
    url.searchParams.set("w", state.semanticWeight.toFixed(2));
    if (state.filters.category !== "all") url.searchParams.set("cat", state.filters.category); else url.searchParams.delete("cat");
    if (state.filters.color !== "all") url.searchParams.set("color", state.filters.color); else url.searchParams.delete("color");
    if (state.filters.priceBand !== "all") url.searchParams.set("price", state.filters.priceBand); else url.searchParams.delete("price");
    for (const [key, value] of [["compact", state.filters.compact], ["waterproof", state.filters.waterproof], ["wireless", state.filters.wireless], ["nc", state.filters.noiseCancellation]] as const) {
      if (value) url.searchParams.set(key, "1"); else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
  }, [state]);

  function chooseQuery(nextQueryId: string) {
    const nextQuery = queries.find((item) => item.id === nextQueryId) ?? queries[0];
    setState((current) => ({ ...current, queryId: nextQuery.id, filters: { ...EMPTY_FILTERS, ...nextQuery.constraints } }));
  }

  function updateFilter<Key extends keyof FilterState>(key: Key, value: FilterState[Key]) {
    setState((current) => ({ ...current, filters: { ...current.filters, [key]: value } }));
  }

  function reset() { setState({ queryId: queries[0].id, method: "hybrid", semanticWeight: 0.5, filters: EMPTY_FILTERS }); }

  const activeConstraintCount = Object.values(state.filters).filter((value) => value !== "all" && value !== false).length;

  return (
    <div className="benchmark-shell">
      {!ready && <div className="loading-state" role="status">Preparing the local fixture…</div>}
      {output.error && <div className="error-state" role="alert">The benchmark could not run: {output.error}</div>}
      <div className="benchmark-controls">
        <div className="control-column query-column">
          <label className="control-label" htmlFor="query-select">Choose a query</label>
          <select id="query-select" value={state.queryId} onChange={(event) => chooseQuery(event.target.value)}>
            {queries.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
          <p className="control-help">{query.description}</p>
        </div>
        <fieldset className="control-column method-column">
          <legend className="control-label">Choose a method</legend>
          <div className="method-options">
            {(Object.keys(methodCopy) as RetrievalMethod[]).map((method) => <button type="button" key={method} className={`method-button ${state.method === method ? "is-active" : ""}`} aria-pressed={state.method === method} onClick={() => setState((current) => ({ ...current, method }))}>{methodCopy[method].label}</button>)}
          </div>
          <p className="control-help">{methodCopy[state.method].detail}</p>
        </fieldset>
        <div className="control-column weight-column">
          <label className="control-label" htmlFor="weight-range">Semantic weight <output htmlFor="weight-range">{Math.round(state.semanticWeight * 100)}%</output></label>
          <input id="weight-range" type="range" min="0" max="1" step="0.05" value={state.semanticWeight} onChange={(event) => setState((current) => ({ ...current, semanticWeight: Number(event.target.value) }))} disabled={state.method !== "hybrid"} />
          <div className="range-ends"><span>keyword</span><span>semantic</span></div>
          <button type="button" className="text-button" onClick={() => setState((current) => ({ ...current, semanticWeight: 0.5 }))}>Reset weight</button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-heading"><span className="control-label">Hard filters</span><span className="filter-count">{activeConstraintCount ? `${activeConstraintCount} active` : "optional"}</span></div>
        <div className="filter-controls">
          <label>Category<select value={state.filters.category} onChange={(event) => updateFilter("category", event.target.value)}><option value="all">All categories</option>{[...new Set(catalog.map((item) => item.category))].sort().map((category) => <option key={category} value={category}>{category}</option>)}</select></label>
          <label>Color<select value={state.filters.color} onChange={(event) => updateFilter("color", event.target.value)}><option value="all">Any color</option>{[...new Set(catalog.map((item) => item.attributes.color))].sort().map((color) => <option key={color} value={color}>{color}</option>)}</select></label>
          <label>Price<select value={state.filters.priceBand} onChange={(event) => updateFilter("priceBand", event.target.value)}><option value="all">Any price</option>{["budget", "mid", "premium"].map((price) => <option key={price} value={price}>{price}</option>)}</select></label>
          <label className="check-label"><input type="checkbox" checked={state.filters.waterproof} onChange={(event) => updateFilter("waterproof", event.target.checked)} />Waterproof</label>
          <label className="check-label"><input type="checkbox" checked={state.filters.compact} onChange={(event) => updateFilter("compact", event.target.checked)} />Compact</label>
          <label className="check-label"><input type="checkbox" checked={state.filters.wireless} onChange={(event) => updateFilter("wireless", event.target.checked)} />Wireless</label>
          <label className="check-label"><input type="checkbox" checked={state.filters.noiseCancellation} onChange={(event) => updateFilter("noiseCancellation", event.target.checked)} />Noise cancelling</label>
          <button type="button" className="reset-button" onClick={reset}>Reset all</button>
        </div>
      </div>

      <div className="benchmark-note"><span className="query-kind">{query.kind}</span><p>{query.editorialNote}</p><span className="share-note">State is shareable in the URL</span></div>

      <div className="benchmark-results">
        <div className="results-header"><div><span className="eyebrow">Results / {methodCopy[state.method].label}</span><h3>Ranked against the same question</h3></div><span className="result-count">{output.results.length} eligible records</span></div>
        {output.results.length === 0 ? <div className="empty-state"><strong>No records meet every constraint.</strong><span>Reset a filter or choose a less constrained query to inspect ranking behavior.</span></div> : <div className="result-list">{output.results.slice(0, 6).map((result, index) => <article className="result-row" key={result.record.id}><div className="rank">{String(index + 1).padStart(2, "0")}</div><div className="result-main"><div className="result-title"><h4>{result.record.name}</h4><span className="result-category">{result.record.category} · {result.record.brand}</span></div><p>{result.record.description}</p><div className="result-tags">{result.matchedFields.map((field) => <span key={field}>{field} match</span>)}{result.filterPassed && <span className="filter-pass">✓ constraints pass</span>}</div></div><div className="result-score"><span>{formatScore(result.score)}</span><small>score</small></div></article>)}</div>}
      </div>

      <div className="metrics-grid"><div className="metric-primary"><span className="eyebrow">Fixture evaluation</span><div className="metric-value">{Math.round(output.metrics.relevanceRate * 100)}<small>%</small></div><p>relevant in top {output.metrics.topK}</p></div><div className="metric"><span className="metric-label">Filter correctness</span><strong>{Math.round(output.metrics.filterPassRate * 100)}%</strong><p>eligible results satisfy hard constraints</p></div><div className="metric"><span className="metric-label">Local elapsed</span><strong>{elapsedMs.toFixed(2)}<small> ms</small></strong><p>relative fixture measurement</p></div><div className="metric"><span className="metric-label">Judged evidence</span><strong>{output.metrics.relevantInTopK}/{output.metrics.topK}</strong><p>query-specific relevance labels</p></div></div>
      <p className="benchmark-footnote">Measured behavior is specific to this checked-in catalog, representation, query, and judgment set. It is not a vendor ranking or a prediction of production latency.</p>
    </div>
  );
}
