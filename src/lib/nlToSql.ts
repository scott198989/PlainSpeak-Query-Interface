import { translateQueryDemo } from './demoTranslator';
import type { NLToSQLResponse, QueryCache } from '@/types';

const CACHE_MAX_SIZE = 100;
const CACHE_TTL = 1000 * 60 * 30; // 30 minutes
const queryCache: Map<string, QueryCache> = new Map();

function normalizeQuery(query: string): string {
  return query
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCachedResult(query: string): QueryCache | null {
  const normalized = normalizeQuery(query);
  const cached = queryCache.get(normalized);

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    cached.hits++;
    return cached;
  }

  if (cached) {
    queryCache.delete(normalized);
  }

  return null;
}

function setCacheResult(query: string, sql: string, result: Record<string, unknown>[], columns: string[]): void {
  const normalized = normalizeQuery(query);

  // Evict oldest entries if cache is full
  if (queryCache.size >= CACHE_MAX_SIZE) {
    const oldestKey = [...queryCache.entries()]
      .sort((a, b) => a[1].timestamp - b[1].timestamp)[0]?.[0];
    if (oldestKey) {
      queryCache.delete(oldestKey);
    }
  }

  queryCache.set(normalized, {
    query,
    normalizedQuery: normalized,
    sql,
    result,
    columns,
    timestamp: Date.now(),
    hits: 0,
  });
}

export async function translateToSQL(query: string): Promise<NLToSQLResponse> {
  // Check cache first
  const cached = getCachedResult(query);
  if (cached) {
    return {
      sql: cached.sql,
      explanation: 'Retrieved from cache',
      confidence: 'high',
    };
  }

  // Use the demo translator (no API needed)
  // Small delay to simulate processing
  await new Promise((resolve) => setTimeout(resolve, 150));

  return translateQueryDemo(query);
}

export function cacheQueryResult(query: string, sql: string, result: Record<string, unknown>[], columns: string[]): void {
  setCacheResult(query, sql, result, columns);
}

export function getCacheStats(): { size: number; hits: number } {
  let totalHits = 0;
  queryCache.forEach((cache) => {
    totalHits += cache.hits;
  });
  return { size: queryCache.size, hits: totalHits };
}

export function clearCache(): void {
  queryCache.clear();
}
