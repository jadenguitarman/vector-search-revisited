# AGENTS.md

## Mission

Build and maintain a fully working, blog-ready Vector Search Revisited benchmark in Next.js and TypeScript. The application must help a reader make a retrieval decision while keeping measurement limits visible.

## Non-negotiable behavior

- Keep the core benchmark local, deterministic, and runnable without external credentials or network access.
- Treat the catalog, query judgments, embedding representation, and measurements as fixture-specific evidence.
- Never frame a small synthetic benchmark as a universal vendor ranking or production performance result.
- Keep exact matching, semantic similarity, hybrid weighting, and hard filtering distinguishable in both code and UI.
- Apply hard filters as correctness constraints before or during ranking; do not hide a post-filtering shortcut behind a relevance score.
- Keep the article readable without interaction and make the benchmark explain the article rather than dominate it.
- Do not add a hosted Algolia adapter until the local evaluation contract is stable and the SPEC explicitly authorizes it.

## Technical rules

- Use TypeScript throughout and do not add JavaScript application logic.
- Use the Next.js App Router and server components by default; keep interactive benchmark state in small client components.
- Keep retrieval and metric calculations in pure, unit-testable TypeScript modules.
- Use one documented local semantic representation for the baseline. Avoid runtime model downloads that make Vercel builds fragile.
- Keep latency measurements labeled as local relative measurements. Do not imply they predict hosted performance.
- Keep the app compatible with a standard Vercel build: no persistent process, local database, native service, or secret required for the baseline.

## UX and accessibility

- Preserve the editorial sequence: decision problem, benchmark, interpretation, decision framework, limitations.
- Use semantic controls with visible labels for method, query, filters, and hybrid weight.
- Make filter failures and relevance differences understandable without color alone.
- Ensure tables and result lists remain readable on narrow screens; allow intentional horizontal scrolling only where necessary.
- Support keyboard operation and `prefers-reduced-motion`.
- Provide explicit loading, error, no-match, and reset states.

## Working method

1. Read `SPEC.md` and inspect the current checkout before changing it.
2. Preserve unrelated user work and existing configuration.
3. Establish the fixture schema and judged query contract before polishing the UI.
4. Implement a vertical slice: one query type, all three methods, filtering, and one trustworthy metric.
5. Add tests for retrieval, filter correctness, metric calculation, and deterministic ordering.
6. Validate local implementation separately from hosted-provider or live-browser claims.

## Required validation

Run the repository’s available equivalents of:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Manually verify exact, paraphrase, ambiguous, and filtered queries; method switching; hybrid-weight changes; keyboard operation; and narrow-screen layout. Do not report a Vercel deployment or provider comparison unless it was actually checked.

## Scope discipline

Do not turn this repository into a production search service, universal benchmark suite, or unqualified build-versus-buy verdict. Update `SPEC.md` before adding new retrieval systems, external providers, credentials, or claims.
