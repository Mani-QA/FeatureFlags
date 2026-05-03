import { useState, useEffect, useCallback } from "react";
import { getCached, setCache } from "../lib/cache";

export interface MarketData {
  value: number;
  change: number;
  changePercent: number;
  currency: string;
  unit: string;
  timestamp: number;
  source: string;
}

interface UseFinancialDataResult {
  data: MarketData | null;
  loading: boolean;
  error: string | null;
  lastUpdated: number | null;
  refetch: () => void;
}

export function useFinancialData(
  endpoint: string,
  refreshIntervalMs = 60_000,
): UseFinancialDataResult {
  const cacheKey = endpoint.replace(/\//g, "_");
  const cached = getCached<MarketData>(cacheKey);

  const [data, setData] = useState<MarketData | null>(cached?.data ?? null);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<number | null>(
    cached?.timestamp ?? null,
  );

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch(endpoint);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as any).error ?? `HTTP ${res.status}`);
      }
      const result: MarketData = await res.json();
      setData(result);
      setError(null);
      setLastUpdated(result.timestamp);
      setCache(cacheKey, result);
    } catch (err: any) {
      setError(err.message);
      // Keep showing cached data on error — don't clear `data`
    } finally {
      setLoading(false);
    }
  }, [endpoint, cacheKey]);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, refreshIntervalMs);
    return () => clearInterval(id);
  }, [fetchData, refreshIntervalMs]);

  return { data, loading, error, lastUpdated, refetch: fetchData };
}
