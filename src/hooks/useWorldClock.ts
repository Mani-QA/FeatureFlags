import { useState, useEffect } from "react";

export interface ClockEntry {
  city: string;
  timezone: string;
  time: string;
  date: string;
  period: string;
}

const LOCATIONS: { city: string; timezone: string }[] = [
  { city: "India", timezone: "Asia/Kolkata" },
  { city: "Vancouver", timezone: "America/Vancouver" },
  { city: "Atlanta", timezone: "America/New_York" },
  { city: "Texas", timezone: "America/Chicago" },
];

function getClockEntries(): ClockEntry[] {
  const now = new Date();
  return LOCATIONS.map(({ city, timezone }) => {
    const timeFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const dateFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
      month: "short",
      day: "numeric",
    });
    const parts = timeFmt.formatToParts(now);
    const period = parts.find((p) => p.type === "dayPeriod")?.value ?? "";
    const timeStr = parts
      .filter((p) => p.type !== "dayPeriod" && p.type !== "literal")
      .map((p) => p.value)
      .join(":");

    return {
      city,
      timezone,
      time: timeStr,
      date: dateFmt.format(now),
      period: period.toUpperCase(),
    };
  });
}

export function useWorldClock(): ClockEntry[] {
  const [clocks, setClocks] = useState<ClockEntry[]>(getClockEntries);

  useEffect(() => {
    const id = setInterval(() => setClocks(getClockEntries()), 1000);
    return () => clearInterval(id);
  }, []);

  return clocks;
}
