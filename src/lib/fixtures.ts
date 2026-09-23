import catalogJson from "@/data/catalog.json";
import queriesJson from "@/data/queries.json";
import type { CatalogRecord, QueryFixture } from "@/lib/types";

export const catalog = catalogJson as CatalogRecord[];
export const queries = queriesJson as unknown as QueryFixture[];

export const defaultQuery = queries[1];
