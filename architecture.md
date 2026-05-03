# Architecture

## System Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                        Cloudflare Workers                        │
│                                                                  │
│  ┌─────────────────┐    ┌────────────────────────────────────┐  │
│  │  Workers Assets  │    │          Hono API Server           │  │
│  │  (Static Files)  │    │                                    │  │
│  │                  │    │  /api/config          → LD config  │  │
│  │  index.html      │    │  /api/market/sp500    → Yahoo      │  │
│  │  *.js, *.css     │    │  /api/market/nifty50  → Yahoo      │  │
│  │                  │    │  /api/exchange/usd-inr→ Frankfurter│  │
│  │                  │    │  /api/exchange/cad-inr→ Frankfurter│  │
│  │                  │    │  /api/market/gold     → Yahoo+FX   │  │
│  │                  │    │  /api/market/silver   → Yahoo+FX   │  │
│  └─────────────────┘    └────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
         │                              │
         │  Serves React SPA            │  Proxies external APIs
         ▼                              ▼
┌─────────────────┐          ┌───────────────────────┐
│     Browser      │          │    External APIs       │
│                  │          │                        │
│  React App       │◄────────│  Yahoo Finance (v8)    │
│  Tailwind CSS    │          │  Frankfurter API       │
│  LD React SDK    │          │  Open ER API (fallback)│
│  localStorage    │          └───────────────────────┘
│                  │
│       │          │
│       ▼          │
│  LaunchDarkly    │
│  (Client SDK)    │
└─────────────────┘
```

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Runtime | Cloudflare Workers | Edge compute and static asset serving |
| Backend Framework | Hono | Lightweight HTTP router for API endpoints |
| Frontend Framework | React 19 | UI rendering with hooks |
| Language | TypeScript | Type safety across frontend and backend |
| Styling | Tailwind CSS v4 | Utility-first CSS framework |
| Build Tool | Vite 6 | Fast frontend bundler with HMR |
| Feature Flags | LaunchDarkly React SDK | Client-side feature flag evaluation |
| Config | wrangler.jsonc | Cloudflare Workers configuration |

## Project Structure

```
FeatureFlags/
├── wrangler.jsonc           # Worker config (assets + bindings)
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite build configuration
├── index.html               # SPA entry point
├── .dev.vars                # Local development secrets
├── .gitignore
│
├── src/
│   ├── worker/
│   │   └── index.ts         # Hono API server (backend)
│   │
│   ├── main.tsx             # React entry + LD provider bootstrap
│   ├── App.tsx              # Root component
│   ├── index.css            # Tailwind imports + theme
│   │
│   ├── components/
│   │   ├── Dashboard.tsx    # Grid layout with all widgets
│   │   ├── Widget.tsx       # Reusable card container
│   │   ├── FinancialWidget.tsx  # Financial data display
│   │   ├── WorldClockWidget.tsx # Multi-timezone clock
│   │   ├── FlaggedWidget.tsx    # LD flag visibility wrapper
│   │   ├── FlagPersister.tsx    # Persists LD flags to localStorage
│   │   └── icons.tsx        # SVG icon components
│   │
│   ├── hooks/
│   │   ├── useFinancialData.ts  # Fetch + cache financial data
│   │   └── useWorldClock.ts     # Real-time clock with Intl API
│   │
│   └── lib/
│       └── cache.ts         # localStorage cache utilities
│
├── dist/client/             # Built frontend assets (gitignored)
├── README.md
└── architecture.md
```

## Data Flow

### Financial Data Pipeline

```
1. React component mounts
   └─► useFinancialData hook initializes
       ├─► Check localStorage for cached data → render immediately if found
       └─► Fetch from /api/market/* or /api/exchange/*
           └─► Worker proxies to external API
               ├─► Success: return data, cache in localStorage
               └─► Failure: try fallback API
                   ├─► Success: return data, cache in localStorage
                   └─► Failure: return error, keep showing cached data
```

### LaunchDarkly Flag Flow

```
1. Page loads
   └─► Fetch /api/config → get LD client-side ID
       ├─► No ID configured → render all widgets (no flag control)
       └─► ID found → initialize LD SDK
           ├─► Read cached flags from localStorage (instant)
           ├─► Connect to LD servers (background)
           ├─► Receive updated flag values
           └─► FlagPersister saves flags to localStorage for next load
```

### Widget Visibility Decision

```
FlaggedWidget component:
  └─► useFlags() → get current flag values
      ├─► Flag is true → render child widget
      └─► Flag is false → render nothing
      └─► Flag is undefined → default to true (show widget)
```

## API Endpoints

All API endpoints are served by the Hono backend running in the Cloudflare Worker.

### `GET /api/config`
Returns the LaunchDarkly client-side ID for SDK initialization.

### `GET /api/market/sp500`
Fetches S&P 500 index data from Yahoo Finance (`^GSPC`).

### `GET /api/market/nifty50`
Fetches Nifty 50 index data from Yahoo Finance (`^NSEI`).

### `GET /api/exchange/usd-inr`
Fetches USD to INR rate. Primary: Frankfurter API. Fallback: Open ER API.

### `GET /api/exchange/cad-inr`
Fetches CAD to INR rate. Primary: Frankfurter API. Fallback: Open ER API.

### `GET /api/market/gold`
Fetches gold futures (`GC=F`) from Yahoo Finance, converts from USD/troy oz to INR/10g using the exchange rate.

### `GET /api/market/silver`
Fetches silver futures (`SI=F`) from Yahoo Finance, converts from USD/troy oz to INR/kg using the exchange rate.

### Response Format
```typescript
{
  value: number;        // Primary data value
  change: number;       // Absolute change from previous close
  changePercent: number; // Percentage change
  currency: string;     // "USD" or "INR"
  unit: string;         // "index", "per USD", "per 10g", "per kg"
  timestamp: number;    // Unix timestamp (ms)
  source: string;       // Data source identifier
}
```

## Security Considerations

- **No API keys exposed**: All external API calls are proxied through the Worker backend. No API keys or secrets are sent to the browser.
- **LaunchDarkly client-side ID**: Stored as a Cloudflare Worker secret (`wrangler secret put`), served to the frontend via `/api/config`. The client-side ID is designed by LaunchDarkly to be safe for browser use.
- **CORS**: Enabled on `/api/*` routes for development flexibility.
- **Content Security**: Workers Assets serves static files with appropriate content types.

## Caching Strategy

| Layer | What | TTL | Storage |
|-------|------|-----|---------|
| Browser | Financial data responses | Until next successful fetch | `localStorage` |
| Browser | LaunchDarkly flag values | Until SDK updates | `localStorage` |
| Worker | External API responses | No caching (real-time) | N/A |

## Fallback Mechanisms

1. **Exchange Rate APIs**: Frankfurter → Open Exchange Rates → cached value
2. **Stock/Metal APIs**: Yahoo Finance → cached value
3. **LaunchDarkly SDK**: localStorage bootstrap → live connection. If no LD configured, all widgets show.
4. **Network offline**: All widgets render with last cached data and show "Using cached data" indicator
