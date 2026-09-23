import assert from "node:assert/strict";
import test from "node:test";
import { catalog, queries } from "@/lib/fixtures";
import { EMPTY_FILTERS, retrieve, satisfiesFilters } from "@/lib/retrieval";
import type { FilterState } from "@/lib/types";

test("exact lookup puts the exact product first for every method", () => {
  const query = queries.find((item) => item.id === "exact-aerobook");
  assert.ok(query);
  for (const method of ["keyword", "semantic", "hybrid"] as const) {
    assert.equal(retrieve(query, catalog, method, EMPTY_FILTERS, 0.5)[0]?.record.id, "aerobook-14");
  }
});

test("hard filters exclude ineligible records before ranking", () => {
  const query = queries.find((item) => item.id === "filtered-waterproof-pack");
  assert.ok(query?.constraints);
  const filters = { ...EMPTY_FILTERS, ...query.constraints } as FilterState;
  const results = retrieve(query, catalog, "keyword", filters);
  assert.ok(results.length > 0);
  assert.ok(results.every((result) => result.record.category === "bag" && result.record.attributes.waterproof && result.record.attributes.compact));
  assert.equal(satisfiesFilters(catalog.find((item) => item.id === "cityline-20")!, filters), false);
});

test("ranking is deterministic and tie-breaking is stable", () => {
  const query = queries.find((item) => item.id === "ambiguous-portable");
  assert.ok(query);
  const first = retrieve(query, catalog, "hybrid", EMPTY_FILTERS, 0.6).map((item) => item.record.id);
  const second = retrieve(query, catalog, "hybrid", EMPTY_FILTERS, 0.6).map((item) => item.record.id);
  assert.deepEqual(first, second);
});

test("all three methods return only records satisfying selected filters", () => {
  const query = queries.find((item) => item.id === "filtered-wireless-quiet");
  assert.ok(query?.constraints);
  const filters = { ...EMPTY_FILTERS, ...query.constraints } as FilterState;
  for (const method of ["keyword", "semantic", "hybrid"] as const) {
    assert.ok(retrieve(query, catalog, method, filters).every((result) => satisfiesFilters(result.record, filters)));
  }
});
