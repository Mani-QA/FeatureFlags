import { type ReactNode, useState } from "react";
import { DotsVerticalIcon, RefreshIcon } from "./icons";

interface WidgetProps {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  className?: string;
  onRefresh?: () => void;
}

export function Widget({ icon, title, children, className = "", onRefresh }: WidgetProps) {
  const [spinning, setSpinning] = useState(false);

  function handleRefresh() {
    if (!onRefresh) return;
    setSpinning(true);
    onRefresh();
    setTimeout(() => setSpinning(false), 800);
  }

  return (
    <div
      className={`bg-white rounded-3xl shadow-lg shadow-black/5 p-6 flex flex-col ${className}`}
      role="region"
      aria-label={title}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-brand-purple" aria-hidden="true">
            {icon}
          </span>
          <h2 className="text-sm font-semibold text-gray-700 tracking-wide uppercase">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-1">
          {onRefresh && (
            <button
              onClick={handleRefresh}
              className="text-gray-400 hover:text-brand-purple transition-colors p-1.5 rounded-lg hover:bg-purple-50"
              aria-label={`Refresh ${title}`}
            >
              <RefreshIcon
                className={`w-4 h-4 ${spinning ? "animate-spin" : ""}`}
              />
            </button>
          )}
          <button
            className="text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-lg hover:bg-gray-100"
            aria-label={`${title} options`}
          >
            <DotsVerticalIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="flex-1">{children}</div>
    </div>
  );
}
