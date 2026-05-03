"use client";

import Link from "next/link";
import { BarChart3, LineChart as LineIcon, PieChart as PieIcon, Gauge, Table as TableIcon } from "lucide-react";
import type { DashboardConfig, ChartType } from "@/types";
import { formatRelativeDate } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const ICONS: Record<ChartType, React.ElementType> = {
  bar: BarChart3,
  line: LineIcon,
  pie: PieIcon,
  kpi: Gauge,
  table: TableIcon,
  horizontal_bar: BarChart3,
};

export function DashboardCard({ dashboard }: { dashboard: DashboardConfig }) {
  const widgetIcons = dashboard.widgets.slice(0, 4).map((w) => ({
    id: w.id,
    type: w.chartType,
    name: w.name,
  }));
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative h-32 border-b border-slate-100 bg-gradient-to-br from-indigo-50 via-white to-slate-50 p-4">
        <div className="grid h-full grid-cols-2 gap-2">
          {widgetIcons.map((w) => {
            const Icon = ICONS[w.type] ?? BarChart3;
            return (
              <div
                key={w.id}
                className="flex items-center gap-2 rounded-md bg-white/80 px-2 py-1.5 text-xs text-slate-600 shadow-sm"
              >
                <Icon size={14} className="text-indigo-500 shrink-0" />
                <span className="truncate">{w.name}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="truncate text-sm font-semibold text-slate-900">
            {dashboard.title}
          </h3>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="muted">
              {dashboard.widgets.length} widget
              {dashboard.widgets.length === 1 ? "" : "s"}
            </Badge>
            <span className="text-xs text-slate-500">
              Updated {formatRelativeDate(dashboard.createdAt)}
            </span>
          </div>
        </div>
        <div className="mt-auto">
          <Link href={`/dashboards/${dashboard.id}`} className="block">
            <Button variant="outline" size="sm" className="w-full">
              Open
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
