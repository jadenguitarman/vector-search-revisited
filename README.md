# Vector Search Revisited

The compact companion demo for the Vector Search Revisited article. It makes query, method, filter, ranking, and fixture-level metric changes visible without turning the demo surface into the article.

This is a self-contained Next.js and TypeScript application. It runs from checked-in fixtures without external credentials and is designed to be deployable on Vercel.

## Reader experience

The root route is a single benchmark surface:

1. A reader chooses a representative query or query type: exact lookup, paraphrase, ambiguous request, or filtered request.
2. The reader switches between lexical, semantic, and hybrid methods.
3. Results show ranking, whether hard filters were respected, and compact metrics.
4. A hybrid-weight control makes the precision/recall tradeoff visible without implying that one weight is universally correct.
5. The surface keeps only concise fixture and timing caveats; the full explanation belongs in the blog post.

The experience should be useful as a blog embed or standalone link. Query, method, and filter state should be shareable in the URL. Results must distinguish measured fixture behavior from editorial judgment.

## Product boundaries

The benchmark is not a vendor leaderboard. A small local catalog cannot establish universal relevance, latency, price, or operational conclusions. Any optional hosted adapter must use the same fixture, query judgments, filters, and reporting rules as the local methods.

The first version should not require an Algolia account. The optional adapter is deliberately outside the core demo so the article remains reproducible.

## Technical direction

- Next.js App Router with TypeScript and strict type checking.
- A checked-in catalog, query set, relevance judgments, and structured filters.
- Pure TypeScript retrieval and evaluation modules.
- Server-rendered benchmark controls and fixture payload with a focused interactive result component.
- A 100vw × 100dvh desktop surface with no page scroll; a 100vw × 200dvh mobile composition for intentional vertical scrolling.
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

## Analytics and privacy

The site records anonymous page views in Conduit when `NEXT_PUBLIC_CONDUIT_APP_KEY` is configured. This public key must be registered for the exact production origin; tracking respects browser Do Not Track. The retrieval and benchmark results remain fixture-only and require no Algolia account or hosted search API.
