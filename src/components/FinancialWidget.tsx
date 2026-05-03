import { type ReactNode } from "react";
import { Widget } from "./Widget";
import { useFinancialData } from "../hooks/useFinancialData";
import { getTimeAgo } from "../lib/cache";

interface FinancialWidgetProps {
  endpoint: string;
  title: string;
  icon: ReactNode;
  prefix?: string;
  refreshInterval?: number;
}

function formatNumber(value: number, prefix?: string): string {
  const formatted = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: value > 1000 ? 0 : 2,
    minimumFractionDigits: value > 1000 ? 0 : 2,
  }).format(value);
  return prefix ? `${prefix}${formatted}` : formatted;
}

export function FinancialWidget({
  endpoint,
  title,
  icon,
  prefix,
  refreshInterval = 60_000,
}: FinancialWidgetProps) {
  const { data, loading, error, lastUpdated, refetch } = useFinancialData(
    endpoint,
    refreshInterval,
  );

  const isPositive = (data?.change ?? 0) >= 0;

  return (
    <Widget icon={icon} title={title} onRefresh={refetch}>
      {loading && !data ? (
        <div className="animate-pulse space-y-3">
          <div className="h-10 bg-gray-200 rounded-lg w-3/4" />
          <div className="h-4 bg-gray-100 rounded w-1/2" />
        </div>
      ) : (
        <>
          <p className="text-3xl font-bold text-gray-900 tracking-tight">
            {data ? formatNumber(data.value, prefix) : "—"}
          </p>

          {data && data.change !== 0 && (
            <div className="flex items-center gap-2 mt-2">
              <span
                className={`inline-flex items-center gap-1 text-sm font-medium px-2 py-0.5 rounded-full ${
                  isPositive
                    ? "text-green-700 bg-green-100"
                    : "text-red-700 bg-red-100"
                }`}
              >
                <span aria-hidden="true">{isPositive ? "▲" : "▼"}</span>
                {Math.abs(data.changePercent).toFixed(2)}%
              </span>
              <span className="text-sm text-gray-500">
                {isPositive ? "+" : ""}
                {formatNumber(data.change, prefix)}
              </span>
            </div>
          )}

          {data?.unit && (
            <p className="text-xs text-gray-400 mt-1 uppercase">
              {data.unit}
            </p>
          )}

          <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
            <span className="text-xs text-gray-400">
              {lastUpdated ? `Updated ${getTimeAgo(lastUpdated)}` : ""}
            </span>
            {error && (
              <span className="text-xs text-amber-500" role="alert">
                Using cached data
              </span>
            )}
          </div>
        </>
      )}
    </Widget>
  );
}
