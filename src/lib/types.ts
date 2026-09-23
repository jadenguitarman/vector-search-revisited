export type RetrievalMethod = "keyword" | "semantic" | "hybrid";

export type QueryKind = "exact" | "paraphrase" | "ambiguous" | "filtered";

export type CatalogRecord = {
  id: string;
  name: string;
  description: string;
  category: string;
  brand: string;
  attributes: {
    color: string;
    priceBand: "budget" | "mid" | "premium";
    wireless?: boolean;
    noiseCancellation?: boolean;
    waterproof?: boolean;
    compact?: boolean;
    capacityLiters?: number;
    batteryHours?: number;
  };
  semanticText: string;
};

export type QueryFixture = {
  id: string;
  label: string;
  kind: QueryKind;
  text: string;
  description: string;
  judgments: Record<string, number>;
  constraints?: Partial<FilterState>;
  editorialNote: string;
};

export type FilterState = {
  category: string;
  color: string;
  priceBand: string;
  compact: boolean;
  waterproof: boolean;
  wireless: boolean;
  noiseCancellation: boolean;
};

export type SearchState = {
  queryId: string;
  method: RetrievalMethod;
  semanticWeight: number;
  filters: FilterState;
};

export type RankedResult = {
  record: CatalogRecord;
  score: number;
  lexicalScore: number;
  semanticScore: number;
  matchedFields: string[];
  filterPassed: boolean;
  relevance: number;
};

export type Evaluation = {
  topK: number;
  relevantInTopK: number;
  relevanceRate: number;
  filterPassRate: number;
  filteredResultCount: number;
};
