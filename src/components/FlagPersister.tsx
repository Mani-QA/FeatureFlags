import { useEffect } from "react";
import { useFlags } from "launchdarkly-react-client-sdk";

const LD_FLAG_CACHE_KEY = "ld_bootstrap_flags";

export function FlagPersister() {
  const flags = useFlags();

  useEffect(() => {
    if (flags && Object.keys(flags).length > 0) {
      try {
        localStorage.setItem(LD_FLAG_CACHE_KEY, JSON.stringify(flags));
      } catch {
        // localStorage may be unavailable
      }
    }
  }, [flags]);

  return null;
}
