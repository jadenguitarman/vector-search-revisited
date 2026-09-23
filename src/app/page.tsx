import Benchmark from "@/components/Benchmark";
import { catalog, defaultQuery, queries } from "@/lib/fixtures";
import { EMPTY_FILTERS } from "@/lib/retrieval";
import type { FilterState, RetrievalMethod, SearchState } from "@/lib/types";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function initialStateFromUrl(params: Record<string, string | string[] | undefined>): SearchState {
  const query = queries.find((item) => item.id === first(params.q)) ?? defaultQuery;
  const methodValue = first(params.m);
  const method: RetrievalMethod = methodValue === "keyword" || methodValue === "semantic" || methodValue === "hybrid" ? methodValue : "hybrid";
  const weightValue = Number(first(params.w));
  const semanticWeight = Number.isFinite(weightValue) ? Math.min(1, Math.max(0, weightValue)) : 0.5;
  const filters: FilterState = {
    ...EMPTY_FILTERS,
    ...query.constraints,
    category: first(params.cat) ?? query.constraints?.category ?? EMPTY_FILTERS.category,
    color: first(params.color) ?? EMPTY_FILTERS.color,
    priceBand: first(params.price) ?? EMPTY_FILTERS.priceBand,
    compact: first(params.compact) === "1" || query.constraints?.compact === true,
    waterproof: first(params.waterproof) === "1" || query.constraints?.waterproof === true,
    wireless: first(params.wireless) === "1" || query.constraints?.wireless === true,
    noiseCancellation: first(params.nc) === "1" || query.constraints?.noiseCancellation === true,
  };
  return { queryId: query.id, method, semanticWeight, filters };
}

export default async function Home({ searchParams }: PageProps) {
  const initialState = initialStateFromUrl(await searchParams);
  return (
    <main>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="Vector Search Revisited home">
          <span className="wordmark-mark">VS</span>
          <span>Vector Search<br />Revisited</span>
        </a>
        <span className="header-note">A local benchmark / an editorial guide</span>
      </header>

      <article id="top" className="article-shell">
        <section className="hero section-rule">
          <p className="eyebrow">Retrieval, with the tradeoffs left in</p>
          <h1>Vector search is a tool.<br /><em>Not a verdict.</em></h1>
          <p className="hero-dek">A small, reproducible benchmark for deciding when keyword search, semantic retrieval, or a hybrid belongs in the next experiment.</p>
          <div className="hero-meta"><span>50 fixture records</span><span>8 judged queries</span><span>0 external credentials</span></div>
        </section>

        <section className="intro-grid section-rule">
          <div>
            <p className="eyebrow">The decision problem</p>
            <h2>Search is not one problem.</h2>
          </div>
          <div className="prose intro-copy">
            <p>Keyword search is often exactly right when a person knows the name, code, or phrase they need. Semantic retrieval helps when the request is expressed differently from the catalog. Hybrid retrieval is useful when both kinds of evidence matter.</p>
            <p>The hard part is knowing which case you have—and making sure relevance never overrides correctness constraints like category, availability, or weather resistance.</p>
          </div>
        </section>

        <section className="benchmark-section section-rule" aria-labelledby="benchmark-title">
          <div className="section-heading">
            <div><p className="eyebrow">01 / Run the benchmark</p><h2 id="benchmark-title">Change the question.<br /><em>Watch the ranking move.</em></h2></div>
            <p className="section-aside">Every result below comes from the same checked-in catalog and judgments. The sample is deliberately small: useful for seeing mechanisms, not for ranking vendors.</p>
          </div>
          <Benchmark catalog={catalog} queries={queries} initialState={initialState} />
        </section>

        <section className="reading-section section-rule">
          <p className="eyebrow">02 / How to read it</p>
          <div className="reading-grid">
            <div className="reading-card"><span className="card-number">01</span><h3>Relevance is judged</h3><p>Top-k relevance uses explicit query judgments, not an impression from the UI. A score is only meaningful against the query it was tested on.</p></div>
            <div className="reading-card"><span className="card-number">02</span><h3>Filters are correctness</h3><p>Hard filters remove ineligible records before ranking. A relevant-looking item that breaks a constraint is not a valid result.</p></div>
            <div className="reading-card"><span className="card-number">03</span><h3>Latency is local</h3><p>Elapsed time is a relative measurement on this fixture in this browser. It does not predict hosted performance, cost, or scale.</p></div>
          </div>
        </section>

        <section className="framework-section section-rule" aria-labelledby="framework-title">
          <div className="section-heading"><div><p className="eyebrow">03 / The decision framework</p><h2 id="framework-title">Start with the job<br /><em>around the query.</em></h2></div><p className="section-aside">The retrieval method is one part of a product decision. Freshness, controls, analytics, operations, and the shape of the user’s intent matter just as much.</p></div>
          <div className="framework-list">
            <div className="framework-row"><span className="framework-label">Keyword</span><p>Choose it first for known-item lookup, exact names, codes, navigational intent, and transparent matching.</p><span className="framework-signal">precision / control</span></div>
            <div className="framework-row"><span className="framework-label">Vector</span><p>Evaluate it for paraphrases, concept matching, and language that does not share words with the catalog.</p><span className="framework-signal">meaning / recall</span></div>
            <div className="framework-row"><span className="framework-label">Hybrid</span><p>Use it when exact signals and semantic signals both carry information—and tune the blend against your own judged queries.</p><span className="framework-signal">balance / tradeoff</span></div>
            <div className="framework-row"><span className="framework-label">Recommendation</span><p>Model preferences, context, inventory, and feedback loops. A search score alone is not a recommendation system.</p><span className="framework-signal">context / taste</span></div>
            <div className="framework-row"><span className="framework-label">Agentic</span><p>Reach for tool use and multi-step retrieval when the task needs planning, actions, or evidence across systems.</p><span className="framework-signal">action / evidence</span></div>
          </div>
        </section>

        <section className="closing section-rule">
          <p className="eyebrow">The honest conclusion</p>
          <h2>Measure the query mix<br /><em>you actually have.</em></h2>
          <p className="closing-copy">There is no universal winner in this fixture, and there should not be one. The useful output is a sharper next experiment: which queries fail, which constraints are non-negotiable, and which signals deserve a place in your ranking function?</p>
        </section>
      </article>
      <footer className="site-footer"><span>Vector Search Revisited</span><span>Local baseline · fixture evidence · September 2026</span></footer>
    </main>
  );
}
