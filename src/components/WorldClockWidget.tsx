import { Widget } from "./Widget";
import { ClockIcon } from "./icons";
import { useWorldClock } from "../hooks/useWorldClock";

const CITY_COLORS: Record<string, string> = {
  India: "bg-brand-purple text-white",
  Vancouver: "bg-brand-lime text-white",
  Atlanta: "bg-brand-purple-light text-gray-900",
  Texas: "bg-gray-800 text-white",
};

export function WorldClockWidget() {
  const clocks = useWorldClock();

  return (
    <Widget
      icon={<ClockIcon />}
      title="World Clock"
      className="md:col-span-2 lg:col-span-3"
    >
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {clocks.map((clock) => (
          <div
            key={clock.city}
            className={`rounded-2xl p-4 text-center ${CITY_COLORS[clock.city] ?? "bg-gray-100 text-gray-900"}`}
          >
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-1">
              {clock.city}
            </p>
            <p className="text-2xl md:text-3xl font-bold tabular-nums tracking-tight">
              {clock.time}
            </p>
            <p className="text-xs font-medium opacity-70 mt-0.5">
              {clock.period}
            </p>
            <p className="text-xs opacity-60 mt-1">{clock.date}</p>
          </div>
        ))}
      </div>
    </Widget>
  );
}
