import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { asyncWithLDProvider } from "launchdarkly-react-client-sdk";
import App from "./App";
import { FlagPersister } from "./components/FlagPersister";
import "./index.css";

async function fetchClientSideId(): Promise<string> {
  try {
    const res = await fetch("/api/config");
    if (!res.ok) throw new Error("Config fetch failed");
    const { ldClientSideId } = await res.json();
    return ldClientSideId ?? "";
  } catch {
    return "";
  }
}

function getCachedFlags(): Record<string, unknown> | undefined {
  try {
    const raw = localStorage.getItem("ld_bootstrap_flags");
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

async function boot() {
  const root = createRoot(document.getElementById("root")!);
  const clientSideId = await fetchClientSideId();

  // If no LD client-side ID is configured, render without flag control
  if (!clientSideId || clientSideId.startsWith("your-")) {
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    );
    return;
  }

  const cachedFlags = getCachedFlags();

  const LDProvider = await asyncWithLDProvider({
    clientSideID: clientSideId,
    context: { kind: "user", key: "dashboard-viewer", anonymous: true },
    options: {
      bootstrap: cachedFlags ?? "localStorage",
    },
    reactOptions: {
      useCamelCaseFlagKeys: true,
    },
  });

  root.render(
    <StrictMode>
      <LDProvider>
        <FlagPersister />
        <App />
      </LDProvider>
    </StrictMode>,
  );
}

boot();
