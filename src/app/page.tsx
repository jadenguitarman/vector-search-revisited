import Link from "next/link";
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
    <main className="demo-viewport">
      <header className="demo-header">
        <Link className="wordmark" href="/" aria-label="Vector Search Revisited home">
          <span className="wordmark-mark">VS</span>
          <span>Vector Search Revisited</span>
        </Link>
        <span className="header-status">local fixture</span>
      </header>
      <Benchmark catalog={catalog} queries={queries} initialState={initialState} />
    </main>
  );
}
