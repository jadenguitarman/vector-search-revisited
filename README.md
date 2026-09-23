# Vector Search Revisited

An editorial companion benchmark for the Vector Search Revisited article. It helps readers decide when keyword search, semantic retrieval, or hybrid retrieval is the appropriate tool instead of presenting vector search as a universal replacement.

This is a self-contained Next.js and TypeScript application. It runs from checked-in fixtures without external credentials and is designed to be deployable on Vercel.

## Reader experience

The page should read like a practical decision guide with an interactive benchmark embedded in the article:

1. The article introduces a small catalog and explains what the benchmark can and cannot establish.
2. A reader chooses a representative query or query type: exact lookup, paraphrase, ambiguous request, or filtered request.
3. The reader switches between lexical, semantic, and hybrid methods.
4. Results show ranking, whether hard filters were respected, and a compact evaluation summary.
5. A hybrid-weight control makes the precision/recall tradeoff visible without implying that one weight is universally correct.
6. The page ends with a decision framework covering keyword, vector, hybrid, recommendation, and agentic retrieval.

The experience should be useful as a blog embed or standalone link. Query, method, and filter state should be shareable in the URL. Results must distinguish measured fixture behavior from editorial judgment.

## Product boundaries

The benchmark is not a vendor leaderboard. A small local catalog cannot establish universal relevance, latency, price, or operational conclusions. Any optional hosted adapter must use the same fixture, query judgments, filters, and reporting rules as the local methods.

The first version should not require an Algolia account. The optional adapter is deliberately outside the core demo so the article remains reproducible.

## Technical direction

- Next.js App Router with TypeScript and strict type checking.
- A checked-in catalog, query set, relevance judgments, and structured filters.
- Pure TypeScript retrieval and evaluation modules.
- Server-rendered article content with a focused interactive benchmark component.
- Accessible controls, responsive result tables, and reduced-motion support.
- No secrets, persistent services, or external model downloads required for the baseline.

## Working locally

The implementation should expose the conventional scripts below once the app is scaffolded:

```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
```

The demo is complete only when the local baseline runs from a clean checkout and the production build succeeds without provider credentials.

## Baseline implementation

The checked-in baseline uses 50 catalog records and 8 judged queries. Keyword retrieval is a small BM25 implementation over weighted name, description, and structured-attribute fields. Semantic retrieval uses cosine similarity over the `semanticText` tag representation stored with each record; it intentionally avoids runtime model downloads. Hybrid retrieval min-max-normalizes each score family within the eligible result set and exposes the semantic blend as a 0–100% control. Hard filters are applied before scoring and ranking, with deterministic relevance and ID tie-breaking.

The elapsed-time figure is measured locally in the browser and is only a relative fixture measurement. It is not evidence about hosted latency, cost, or scale. The local baseline contains no hosted adapter, API route, database, credentials, or external model dependency.
