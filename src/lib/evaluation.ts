import type { Evaluation, RankedResult } from "@/lib/types";

export function evaluate(results: RankedResult[], topK = 5): Evaluation {
  const topResults = results.slice(0, topK);
  const relevantInTopK = topResults.filter((result) => result.relevance > 0).length;
  const filterPasses = results.filter((result) => result.filterPassed).length;
  return {
    topK,
    relevantInTopK,
    relevanceRate: topResults.length === 0 ? 0 : relevantInTopK / topResults.length,
    filterPassRate: results.length === 0 ? 1 : filterPasses / results.length,
    filteredResultCount: results.length,
  };
}
