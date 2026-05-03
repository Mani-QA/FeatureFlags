import { FinancialWidget } from "./FinancialWidget";
import { WorldClockWidget } from "./WorldClockWidget";
import { FlaggedWidget } from "./FlaggedWidget";
import {
  TrendingUpIcon,
  BarChartIcon,
  CurrencyIcon,
  MapleLeafIcon,
  GoldIcon,
  SilverIcon,
} from "./icons";

export function Dashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-green-light via-purple-100 to-brand-purple-bg">
      <header className="px-6 pt-8 pb-2 max-w-7xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">
          Live Dashboard
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          Real-time financial data &amp; world clocks
        </p>
      </header>

      <main className="px-6 py-6 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <FlaggedWidget flagKey="showSp500Widget">
            <FinancialWidget
              endpoint="/api/market/sp500"
              title="S&P 500"
              icon={<TrendingUpIcon />}
            />
          </FlaggedWidget>

          <FlaggedWidget flagKey="showNifty50Widget">
            <FinancialWidget
              endpoint="/api/market/nifty50"
              title="Nifty 50"
              icon={<BarChartIcon />}
            />
          </FlaggedWidget>

          <FlaggedWidget flagKey="showUsdInrWidget">
            <FinancialWidget
              endpoint="/api/exchange/usd-inr"
              title="USD → INR"
              icon={<CurrencyIcon />}
              prefix="₹"
              refreshInterval={300_000}
            />
          </FlaggedWidget>

          <FlaggedWidget flagKey="showCadInrWidget">
            <FinancialWidget
              endpoint="/api/exchange/cad-inr"
              title="CAD → INR"
              icon={<MapleLeafIcon />}
              prefix="₹"
              refreshInterval={300_000}
            />
          </FlaggedWidget>

          <FlaggedWidget flagKey="showGoldWidget">
            <FinancialWidget
              endpoint="/api/market/gold"
              title="Gold"
              icon={<GoldIcon />}
              prefix="₹"
            />
          </FlaggedWidget>

          <FlaggedWidget flagKey="showSilverWidget">
            <FinancialWidget
              endpoint="/api/market/silver"
              title="Silver"
              icon={<SilverIcon />}
              prefix="₹"
            />
          </FlaggedWidget>

          <FlaggedWidget flagKey="showWorldClockWidget">
            <WorldClockWidget />
          </FlaggedWidget>
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-gray-500/70">
        Data from Yahoo Finance &amp; Frankfurter · Feature flags by LaunchDarkly
      </footer>
    </div>
  );
}
