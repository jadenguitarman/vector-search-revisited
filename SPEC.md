# Vector Search Revisited Specification

## 1. Purpose

Create a reproducible benchmark that shows what lexical retrieval, vector similarity, and hybrid ranking each solve—and what they leave to the surrounding product and operations.

The demo must answer: “Given my query mix, filters, latency needs, and operating constraints, which retrieval approach should I evaluate first?”

## 2. Goals

- Compare lexical, semantic, and hybrid retrieval on representative query types.
- Make exactness, semantic similarity, filter correctness, and ranking tradeoffs visible.
- Provide measured fixture-level metrics with enough context to interpret them.
- Keep the benchmark reproducible without an Algolia account or hosted vector database.
- Support a later adapter without allowing provider output to redefine the baseline.

## 3. Non-goals

- Producing a universal vendor leaderboard.
- Claiming that local latency predicts hosted latency or cost.
- Recommending a platform without considering analytics, freshness, controls, operations, and pricing.
- Building a production ingestion, indexing, or query service.

## 4. User experience

The root route `/` is a single viewport-filling demonstration surface with:

- A query browser covering exact lookup, paraphrase, ambiguous request, and hard-filter cases.
- Method controls for `Keyword`, `Semantic`, and `Hybrid` retrieval.
- A hybrid-weight control with a visible numeric value and reset action.
- Optional structured filters appropriate to the selected query.
- Ranked results showing score, rank, matched fields, and filter status.
- A compact metrics panel showing top-k relevance, filter correctness, and local elapsed time.
- Concise caveats that identify fixture evidence and local relative timing without reproducing the article.
- A desktop footprint of `100vw × 100dvh` with no page scroll and a mobile footprint of `100vw × 200dvh` with intentional vertical composition.

The selected query, method, hybrid weight, and filters should be serializable in the URL for shareable demo links. The default page must render useful controls and initial ranked results before client hydration.

## 5. Fixture and judgment model

Use a checked-in JSON fixture containing roughly 50–100 catalog records. Each record should include:

- Stable ID
- Name and description
- Category and brand
- Structured attributes used by filters
- A documented semantic representation

Use a checked-in query set containing exact lookups, paraphrases, ambiguous requests, and hard-filter requests. Each query must include explicit relevance judgments or expected constraints. The benchmark must distinguish:

- Relevance judgments used for top-k metrics
- Hard constraints that must never be violated
- Editorial notes explaining the intended retrieval challenge

## 6. Retrieval behavior

Implement pure TypeScript modules for:

1. Lexical retrieval using a documented BM25 or TF-IDF implementation.
2. Semantic retrieval using one documented local vector representation and cosine similarity.
3. Hybrid retrieval using a normalized, exposed blend of lexical and semantic scores.
4. Filter application that guarantees returned records satisfy the selected hard constraints.
5. Deterministic ranking and tie-breaking.

The chosen lexical method and semantic representation must be documented in the UI or README. Do not silently tune the method per query.

## 7. Evaluation behavior

For each selected query, calculate and display:

- Top-k relevance using the checked-in judgments.
- Filter correctness or constraint pass rate.
- Local elapsed time, explicitly labeled as a relative fixture measurement.
- Result-set differences between methods where useful.

The evaluation code must be independent from React rendering and covered by tests. A small catalog is acceptable, but the UI must state that sample size limits generalization.

## 8. Technical architecture

- Next.js App Router.
- TypeScript with strict mode.
- Server-rendered benchmark controls and fixture payload.
- Client component for query/method/filter controls and result comparison.
- Pure retrieval and evaluation modules with unit tests.
- No required API route, database, external model download, or provider credential. The shared folder-level SignalDock integration is optional, records anonymous page reads only, and is not part of the retrieval benchmark.

## 9. Optional hosted adapter

Only after the local contract is stable, a future adapter may index the same fixture in Algolia and compare hosted behavior. It must:

- Be opt-in and absent from the default local path.
- Keep credentials server-side.
- Use the same query set, judgments, filters, and metric definitions.
- Label hosted results separately from local results.
- Avoid claiming that one small fixture establishes a universal vendor conclusion.

## 10. Acceptance criteria

- A clean checkout installs, starts, tests, and builds using documented commands.
- The baseline works without environment variables or network access.
- Exact, paraphrase, ambiguous, and filtered cases are represented.
- All three methods produce deterministic results for the same inputs.
- Hard-filter violations are detected by tests and never presented as valid results.
- At least one case shows lexical precision, one shows semantic recall, and one makes hybrid tradeoffs visible without editorially declaring a universal winner.
- Metrics are traceable to checked-in judgments.
- The layout is usable at desktop and narrow widths and the controls are keyboard accessible.
- Copy clearly separates measured fixture behavior from production or vendor claims.
