# Live Dashboard

A real-time financial dashboard built with **React**, **TypeScript**, and **Tailwind CSS**, deployed on **Cloudflare Workers**. Widget visibility is controlled by **LaunchDarkly** feature flags.

## Features

### Financial Widgets
- **S&P 500** — Live index value with daily change percentage
- **Nifty 50** — Live index value with daily change percentage
- **USD → INR** — Current exchange rate
- **CAD → INR** — Current exchange rate
- **Gold** — Price in INR per 10 grams
- **Silver** — Price in INR per kilogram

### World Clock
Displays the current time in four locations:
- India (IST)
- Vancouver (PST/PDT)
- Atlanta (EST/EDT)
- Texas (CST/CDT)

### Resilient Data Fetching
- All financial data is fetched from reliable free APIs via the Cloudflare Worker backend
- **Primary sources**: Yahoo Finance (stocks, metals), Frankfurter API (exchange rates)
- **Fallback sources**: Open Exchange Rates API
- **Local caching**: Every successful API response is stored in `localStorage`. If a live fetch fails, the widget displays the last known good value with a "Using cached data" indicator

### LaunchDarkly Feature Flags
Every widget's visibility is controlled by a dedicated boolean feature flag:

| Widget | Flag Key | Camel-Case (React) |
|--------|----------|--------------------|
| S&P 500 | `show-sp500-widget` | `showSp500Widget` |
| Nifty 50 | `show-nifty50-widget` | `showNifty50Widget` |
| USD → INR | `show-usd-inr-widget` | `showUsdInrWidget` |
| CAD → INR | `show-cad-inr-widget` | `showCadInrWidget` |
| Gold | `show-gold-widget` | `showGoldWidget` |
| Silver | `show-silver-widget` | `showSilverWidget` |
| World Clock | `show-world-clock-widget` | `showWorldClockWidget` |

**Flag caching**: The SDK is configured with `bootstrap: 'localStorage'`. On page load, flag values are read from the local cache first, so widget visibility is instant. The SDK then connects to LaunchDarkly in the background and updates flags if they've changed.

## Setup

### Prerequisites
- Node.js 20+
- A Cloudflare account (with Workers enabled)
- A LaunchDarkly account (free trial available)

### Install Dependencies
```bash
npm install
```

### Configure LaunchDarkly

1. Log in to the [LaunchDarkly dashboard](https://app.launchdarkly.com)
2. Go to **Account Settings → Projects → Your Project → Production environment**
3. Copy the **Client-side ID** (not the SDK key or mobile key)
4. Set it as a secret on your Cloudflare Worker:

```bash
npx wrangler secret put LD_CLIENT_SIDE_ID
# Paste your client-side ID when prompted
```

For local development, add it to `.dev.vars`:
```
LD_CLIENT_SIDE_ID=your-client-side-id-here
```

> **Note**: The dashboard works without a LaunchDarkly client-side ID — all widgets are shown by default. Feature flags add the ability to toggle individual widgets on/off from the LaunchDarkly dashboard.

### Local Development
```bash
npm run build   # Build the React frontend
npm run dev     # Start the Worker dev server with built assets
```

### Deploy
```bash
npm run deploy
```

This builds the React frontend and deploys the Worker + assets to Cloudflare.

## Data Sources

| Data Point | Primary API | Fallback |
|-----------|-------------|----------|
| S&P 500 | Yahoo Finance (`^GSPC`) | Cached value |
| Nifty 50 | Yahoo Finance (`^NSEI`) | Cached value |
| USD → INR | Frankfurter API | Open Exchange Rates |
| CAD → INR | Frankfurter API | Open Exchange Rates |
| Gold (INR) | Yahoo Finance (`GC=F`) + Frankfurter | Cached value |
| Silver (INR) | Yahoo Finance (`SI=F`) + Frankfurter | Cached value |

### Refresh Intervals
- Stock indices & metals: every 60 seconds
- Exchange rates: every 5 minutes
- World clock: every 1 second

## Live URL
[https://live-dashboard.www5.workers.dev](https://live-dashboard.www5.workers.dev)
