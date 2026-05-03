import { type ReactNode } from "react";
import { useFlags } from "launchdarkly-react-client-sdk";

interface FlaggedWidgetProps {
  flagKey: string;
  children: ReactNode;
}

export function FlaggedWidget({ flagKey, children }: FlaggedWidgetProps) {
  const flags = useFlags();
  const isVisible = flags[flagKey] ?? true;

  if (!isVisible) return null;
  return <>{children}</>;
}
