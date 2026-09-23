import assert from "node:assert/strict";
import test from "node:test";
import { evaluate } from "@/lib/evaluation";
import type { RankedResult } from "@/lib/types";

const result = (relevance: number, filterPassed = true): RankedResult => ({
  record: { id: String(relevance), name: "", description: "", category: "", brand: "", attributes: { color: "", priceBand: "budget", compact: false }, semanticText: "" },
  score: 0,
  lexicalScore: 0,
  semanticScore: 0,
  matchedFields: [],
  filterPassed,
  relevance,
});

test("top-k relevance is calculated from checked-in judgments", () => {
  const metrics = evaluate([result(3), result(0), result(2)], 2);
  assert.equal(metrics.relevantInTopK, 1);
  assert.equal(metrics.relevanceRate, 0.5);
});

test("an empty filtered result set is a correct zero-result outcome", () => {
  const metrics = evaluate([]);
  assert.equal(metrics.relevanceRate, 0);
  assert.equal(metrics.filterPassRate, 1);
  assert.equal(metrics.filteredResultCount, 0);
});
