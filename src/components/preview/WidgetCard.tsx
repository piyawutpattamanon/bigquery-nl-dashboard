"use client";

import { AlertCircle } from "lucide-react";
import type { QueryResult, Widget } from "@/types";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { ChartRenderer } from "./charts/ChartRenderer";

export function WidgetCard({
  widget,
  result,
  loading,
  onRetry,
}: {
  widget: Widget;
  result: QueryResult | null;
  loading: boolean;
  onRetry: () => void;
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-4 py-2.5">
        <h3 className="text-sm font-semibold text-slate-900">{widget.name}</h3>
      </div>
      <div className="relative flex-1 overflow-hidden p-2">
        {loading && (
          <div className="flex h-full w-full flex-col gap-3 p-3">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="flex-1 w-full" />
          </div>
        )}
        {!loading && result && result.error && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <AlertCircle size={20} className="text-red-500" />
            <div className="text-sm text-slate-700">Could not load data</div>
            <Button variant="outline" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </div>
        )}
        {!loading && result && !result.error && (
          <ChartRenderer widget={widget} data={result} />
        )}
      </div>
    </div>
  );
}
