import { Hono } from "hono";
import { cors } from "hono/cors";

type Bindings = {
  ASSETS: Fetcher;
  LD_CLIENT_SIDE_ID: string;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use("/api/*", cors());

interface MarketDataResponse {
  value: number;
  change: number;
  changePercent: number;
  currency: string;
  unit: string;
  timestamp: number;
  source: string;
}

// ── Config endpoint ──────────────────────────────────────────────────
app.get("/api/config", (c) => {
  return c.json({ ldClientSideId: c.env.LD_CLIENT_SIDE_ID ?? "" });
});

// ── Yahoo Finance helper ─────────────────────────────────────────────
async function fetchYahooChart(symbol: string): Promise<{
  price: number;
  previousClose: number;
  currency: string;
}> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`;
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`Yahoo Finance ${res.status}`);
  const data: any = await res.json();
  const meta = data.chart?.result?.[0]?.meta;
  if (!meta) throw new Error("Invalid Yahoo Finance response");
  return {
    price: meta.regularMarketPrice,
    previousClose: meta.chartPreviousClose ?? meta.previousClose ?? meta.regularMarketPrice,
    currency: meta.currency ?? "USD",
  };
}

// ── Frankfurter exchange rate helper ─────────────────────────────────
async function fetchFrankfurterRate(from: string, to: string): Promise<number> {
  const url = `https://api.frankfurter.app/latest?from=${from}&to=${to}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Frankfurter API ${res.status}`);
  const data: any = await res.json();
  return data.rates[to];
}

// ── Fallback exchange rate helper ────────────────────────────────────
async function fetchOpenErRate(from: string, to: string): Promise<number> {
  const url = `https://open.er-api.com/v6/latest/${from}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Open ER API ${res.status}`);
  const data: any = await res.json();
  return data.rates[to];
}

async function getExchangeRate(from: string, to: string): Promise<number> {
  try {
    return await fetchFrankfurterRate(from, to);
  } catch {
    return await fetchOpenErRate(from, to);
  }
}

// ── S&P 500 ──────────────────────────────────────────────────────────
app.get("/api/market/sp500", async (c) => {
  try {
    const yahoo = await fetchYahooChart("^GSPC");
    const change = yahoo.price - yahoo.previousClose;
    const changePercent = (change / yahoo.previousClose) * 100;
    const result: MarketDataResponse = {
      value: parseFloat(yahoo.price.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      currency: "USD",
      unit: "index",
      timestamp: Date.now(),
      source: "yahoo",
    };
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 502);
  }
});

// ── Nifty 50 ─────────────────────────────────────────────────────────
app.get("/api/market/nifty50", async (c) => {
  try {
    const yahoo = await fetchYahooChart("^NSEI");
    const change = yahoo.price - yahoo.previousClose;
    const changePercent = (change / yahoo.previousClose) * 100;
    const result: MarketDataResponse = {
      value: parseFloat(yahoo.price.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      currency: "INR",
      unit: "index",
      timestamp: Date.now(),
      source: "yahoo",
    };
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 502);
  }
});

// ── USD to INR ───────────────────────────────────────────────────────
app.get("/api/exchange/usd-inr", async (c) => {
  try {
    const rate = await getExchangeRate("USD", "INR");
    const result: MarketDataResponse = {
      value: parseFloat(rate.toFixed(4)),
      change: 0,
      changePercent: 0,
      currency: "INR",
      unit: "per USD",
      timestamp: Date.now(),
      source: "frankfurter",
    };
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 502);
  }
});

// ── CAD to INR ───────────────────────────────────────────────────────
app.get("/api/exchange/cad-inr", async (c) => {
  try {
    const rate = await getExchangeRate("CAD", "INR");
    const result: MarketDataResponse = {
      value: parseFloat(rate.toFixed(4)),
      change: 0,
      changePercent: 0,
      currency: "INR",
      unit: "per CAD",
      timestamp: Date.now(),
      source: "frankfurter",
    };
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 502);
  }
});

// ── Gold Price in INR (per gram) ─────────────────────────────────────
app.get("/api/market/gold", async (c) => {
  try {
    const [yahoo, usdInr] = await Promise.all([
      fetchYahooChart("GC=F"),
      getExchangeRate("USD", "INR"),
    ]);
    const TROY_OZ_TO_GRAMS = 31.1035;
    const pricePerGramInr = (yahoo.price / TROY_OZ_TO_GRAMS) * usdInr;
    const prevPerGramInr = (yahoo.previousClose / TROY_OZ_TO_GRAMS) * usdInr;
    const change = pricePerGramInr - prevPerGramInr;
    const changePercent = (change / prevPerGramInr) * 100;

    const result: MarketDataResponse = {
      value: parseFloat(pricePerGramInr.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      currency: "INR",
      unit: "per gram",
      timestamp: Date.now(),
      source: "yahoo+frankfurter",
    };
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 502);
  }
});

// ── Silver Price in INR (per gram) ───────────────────────────────────
app.get("/api/market/silver", async (c) => {
  try {
    const [yahoo, usdInr] = await Promise.all([
      fetchYahooChart("SI=F"),
      getExchangeRate("USD", "INR"),
    ]);
    const TROY_OZ_TO_GRAMS = 31.1035;
    const pricePerGramInr = (yahoo.price / TROY_OZ_TO_GRAMS) * usdInr;
    const prevPerGramInr = (yahoo.previousClose / TROY_OZ_TO_GRAMS) * usdInr;
    const change = pricePerGramInr - prevPerGramInr;
    const changePercent = (change / prevPerGramInr) * 100;

    const result: MarketDataResponse = {
      value: parseFloat(pricePerGramInr.toFixed(2)),
      change: parseFloat(change.toFixed(2)),
      changePercent: parseFloat(changePercent.toFixed(2)),
      currency: "INR",
      unit: "per gram",
      timestamp: Date.now(),
      source: "yahoo+frankfurter",
    };
    return c.json(result);
  } catch (err: any) {
    return c.json({ error: err.message }, 502);
  }
});

// ── SPA fallback ─────────────────────────────────────────────────────
app.get("*", async (c) => {
  const response = await c.env.ASSETS.fetch(c.req.raw);
  if (response.status === 404) {
    const url = new URL(c.req.url);
    url.pathname = "/index.html";
    return c.env.ASSETS.fetch(new Request(url.toString()));
  }
  return response;
});

export default app;
