import type {
  CatalogRecord,
  FilterState,
  QueryFixture,
  RankedResult,
  RetrievalMethod,
} from "@/lib/types";

const STOP_WORDS = new Set(["a", "an", "and", "for", "in", "of", "on", "the", "to", "with"]);

export const EMPTY_FILTERS: FilterState = {
  category: "all",
  color: "all",
  priceBand: "all",
  compact: false,
  waterproof: false,
  wireless: false,
  noiseCancellation: false,
};

export function tokenize(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function attributeText(record: CatalogRecord): string {
  const attributes = record.attributes;
  return [
    record.category,
    record.brand,
    attributes.color,
    attributes.priceBand,
    attributes.wireless ? "wireless" : "wired",
    attributes.noiseCancellation ? "noise cancellation quiet" : "",
    attributes.waterproof ? "waterproof weather resistant rain" : "",
    attributes.compact ? "compact small" : "",
  ].join(" ");
}

function weightedDocuments(record: CatalogRecord): Array<{ text: string; weight: number; field: string }> {
  return [
    { text: record.name, weight: 3, field: "name" },
    { text: record.description, weight: 1.5, field: "description" },
    { text: attributeText(record), weight: 1, field: "attributes" },
  ];
}

function termFrequency(tokens: string[]): Map<string, number> {
  const frequencies = new Map<string, number>();
  tokens.forEach((token) => frequencies.set(token, (frequencies.get(token) ?? 0) + 1));
  return frequencies;
}

function idf(term: string, documents: string[][]): number {
  const containing = documents.filter((document) => document.includes(term)).length;
  return Math.log(1 + (documents.length - containing + 0.5) / (containing + 0.5));
}

function lexicalScore(query: string, record: CatalogRecord, allRecords: CatalogRecord[]): { score: number; fields: string[] } {
  const queryTokens = tokenize(query);
  const allDocumentTokens = allRecords.map((item) => tokenize(`${item.name} ${item.description} ${attributeText(item)}`));
  const averageLength = allDocumentTokens.reduce((sum, document) => sum + document.length, 0) / allDocumentTokens.length;
  const k1 = 1.2;
  const b = 0.75;
  let score = 0;
  const fields = new Set<string>();

  for (const document of weightedDocuments(record)) {
    const tokens = tokenize(document.text);
    const frequencies = termFrequency(tokens);
    for (const term of queryTokens) {
      const frequency = frequencies.get(term) ?? 0;
      if (frequency === 0) continue;
      const termScore = idf(term, allDocumentTokens) * ((frequency * (k1 + 1)) / (frequency + k1 * (1 - b + b * (tokens.length / averageLength))));
      score += termScore * document.weight;
      fields.add(document.field);
    }
  }
  return { score, fields: [...fields] };
}

function vectorFromTokens(tokens: string[], vocabulary: string[]): number[] {
  const counts = termFrequency(tokens);
  return vocabulary.map((term) => counts.get(term) ?? 0);
}

function cosineSimilarity(left: number[], right: number[]): number {
  const dot = left.reduce((sum, value, index) => sum + value * right[index], 0);
  const leftMagnitude = Math.sqrt(left.reduce((sum, value) => sum + value * value, 0));
  const rightMagnitude = Math.sqrt(right.reduce((sum, value) => sum + value * value, 0));
  if (leftMagnitude === 0 || rightMagnitude === 0) return 0;
  return dot / (leftMagnitude * rightMagnitude);
}

function semanticScore(query: string, record: CatalogRecord, allRecords: CatalogRecord[]): number {
  const documents = allRecords.map((item) => tokenize(item.semanticText));
  const vocabulary = [...new Set(["...", ...tokenize(query), ...documents.flat()])].filter((term) => term !== "...");
  return cosineSimilarity(vectorFromTokens(tokenize(query), vocabulary), vectorFromTokens(tokenize(record.semanticText), vocabulary));
}

export function satisfiesFilters(record: CatalogRecord, filters: FilterState): boolean {
  const attributes = record.attributes;
  return (
    (filters.category === "all" || record.category === filters.category) &&
    (filters.color === "all" || attributes.color === filters.color) &&
    (filters.priceBand === "all" || attributes.priceBand === filters.priceBand) &&
    (!filters.compact || attributes.compact === true) &&
    (!filters.waterproof || attributes.waterproof === true) &&
    (!filters.wireless || attributes.wireless === true) &&
    (!filters.noiseCancellation || attributes.noiseCancellation === true)
  );
}

function normalized(value: number, maximum: number): number {
  return maximum === 0 ? 0 : value / maximum;
}

export function retrieve(
  query: QueryFixture,
  records: CatalogRecord[],
  method: RetrievalMethod,
  filters: FilterState = EMPTY_FILTERS,
  semanticWeight = 0.5,
): RankedResult[] {
  const eligible = records.filter((record) => satisfiesFilters(record, filters));
  const scored = eligible.map((record) => {
    const lexical = lexicalScore(query.text, record, records);
    const semantic = semanticScore(query.text, record, records);
    return { record, lexical, semantic };
  });
  const maxLexical = Math.max(...scored.map((item) => item.lexical.score), 0);
  const maxSemantic = Math.max(...scored.map((item) => item.semantic), 0);

  return scored
    .map(({ record, lexical, semantic }) => {
      const lexicalNormalized = normalized(lexical.score, maxLexical);
      const semanticNormalized = normalized(semantic, maxSemantic);
      const score = method === "keyword" ? lexicalNormalized : method === "semantic" ? semanticNormalized : (1 - semanticWeight) * lexicalNormalized + semanticWeight * semanticNormalized;
      return {
        record,
        score,
        lexicalScore: lexicalNormalized,
        semanticScore: semanticNormalized,
        matchedFields: lexical.fields,
        filterPassed: true,
        relevance: query.judgments[record.id] ?? 0,
      } satisfies RankedResult;
    })
    .sort((left, right) => right.score - left.score || right.relevance - left.relevance || left.record.id.localeCompare(right.record.id));
}
