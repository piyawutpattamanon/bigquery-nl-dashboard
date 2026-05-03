"use client";

import { BarChart3, LineChart, PieChart, Gauge, Table as TableIcon } from "lucide-react";
import type { ChartType, Widget } from "@/types";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { SqlPreview } from "./SqlPreview";

const CHART_OPTIONS: { type: ChartType; label: string; Icon: React.ElementType }[] = [
  { type: "bar", label: "Bar", Icon: BarChart3 },
  { type: "line", label: "Line", Icon: LineChart },
  { type: "pie", label: "Pie", Icon: PieChart },
  { type: "kpi", label: "KPI", Icon: Gauge },
  { type: "table", label: "Table", Icon: TableIcon },
  { type: "horizontal_bar", label: "H-Bar", Icon: BarChart3 },
];

export function WidgetConfigCard({
  widget,
  index,
  onChange,
}: {
  widget: Widget;
  index: number;
  onChange: (partial: Partial<Widget>) => void;
}) {
  return (
    <div className="animate-fade-in rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <Badge variant="accent">Widget {index + 1}</Badge>
      </div>

      <label className="block text-xs font-medium text-slate-500">Name</label>
      <Input
        value={widget.name}
        onChange={(e) => onChange({ name: e.target.value })}
        className="mt-1 mb-3"
      />

      <label className="block text-xs font-medium text-slate-500">
        Chart type
      </label>
      <div className="mt-1 mb-3 flex flex-wrap gap-1.5">
        {CHART_OPTIONS.map((o) => {
          const active = o.type === widget.chartType;
          return (
            <button
              key={o.type}
              type="button"
              onClick={() => onChange({ chartType: o.type })}
              className={cn(
                "inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition",
                active
                  ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              <o.Icon size={13} />
              {o.label}
            </button>
          );
        })}
      </div>

      {widget.dimensions.length > 0 && (
        <div className="mb-2">
          <div className="text-xs font-medium text-slate-500">Dimensions</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {widget.dimensions.map((d) => (
              <Badge key={d}>{d}</Badge>
            ))}
          </div>
        </div>
      )}
      {widget.measures.length > 0 && (
        <div className="mb-3">
          <div className="text-xs font-medium text-slate-500">Measures</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {widget.measures.map((m) => (
              <Badge key={m} variant="accent">
                {m}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <SqlPreview sql={widget.sql} />
    </div>
  );
}
