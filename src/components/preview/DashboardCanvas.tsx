"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Responsive, WidthProvider, Layout } from "react-grid-layout";
import type { DashboardConfig, QueryResult } from "@/types";
import { runQuery } from "@/lib/api";
import { WidgetCard } from "./WidgetCard";

const ResponsiveGrid = WidthProvider(Responsive);

type Props = {
  config: DashboardConfig;
  editable?: boolean;
  onLayoutChange?: (layout: DashboardConfig["layout"]) => void;
};

export function DashboardCanvas({ config, editable, onLayoutChange }: Props) {
  const [results, setResults] = useState<Record<string, QueryResult>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const fetchWidget = useCallback(async (widget: DashboardConfig["widgets"][number]) => {
    setLoading((prev) => ({ ...prev, [widget.id]: true }));
    try {
      const res = await runQuery(widget.id, widget.sql);
      setResults((prev) => ({ ...prev, [widget.id]: res }));
    } catch (err) {
      setResults((prev) => ({
        ...prev,
        [widget.id]: {
          widgetId: widget.id,
          columns: [],
          rows: [],
          error: err instanceof Error ? err.message : "unknown error",
        },
      }));
    } finally {
      setLoading((prev) => ({ ...prev, [widget.id]: false }));
    }
  }, []);

  useEffect(() => {
    config.widgets.forEach(fetchWidget);
  }, [config.id, config.widgets, fetchWidget]);

  const layouts = useMemo(
    () => ({
      lg: config.layout.map((p) => ({ ...p, minW: 2, minH: 3 })),
    }),
    [config.layout],
  );

  const handleLayoutChange = (current: Layout[]) => {
    if (!onLayoutChange) return;
    onLayoutChange(
      current.map((l) => ({ i: l.i, x: l.x, y: l.y, w: l.w, h: l.h })),
    );
  };

  if (config.widgets.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white text-sm text-slate-500">
        No widgets in this dashboard
      </div>
    );
  }

  return (
    <ResponsiveGrid
      className="layout"
      layouts={layouts}
      breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
      cols={{ lg: 12, md: 12, sm: 6, xs: 4, xxs: 2 }}
      rowHeight={36}
      margin={[16, 16]}
      isDraggable={!!editable}
      isResizable={!!editable}
      draggableCancel=".no-drag"
      onLayoutChange={handleLayoutChange}
    >
      {config.widgets.map((w) => (
        <div key={w.id}>
          <WidgetCard
            widget={w}
            result={results[w.id] ?? null}
            loading={loading[w.id] ?? !results[w.id]}
            onRetry={() => fetchWidget(w)}
          />
        </div>
      ))}
    </ResponsiveGrid>
  );
}
