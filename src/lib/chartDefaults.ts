import type { ChartType, GridPosition } from "@/types";

export const CHART_COLORS = [
  "#6366f1",
  "#06b6d4",
  "#f59e0b",
  "#ef4444",
  "#10b981",
  "#8b5cf6",
];

export const CHART_DEFAULT_SIZE: Record<
  ChartType,
  { w: number; h: number }
> = {
  bar: { w: 6, h: 8 },
  line: { w: 12, h: 8 },
  pie: { w: 4, h: 8 },
  kpi: { w: 3, h: 4 },
  table: { w: 12, h: 10 },
  horizontal_bar: { w: 6, h: 8 },
};

export function defaultLayoutFor(
  widgets: { id: string; chartType: ChartType }[],
): GridPosition[] {
  const positions: GridPosition[] = [];
  let cursorX = 0;
  let cursorY = 0;
  let rowHeight = 0;
  for (const w of widgets) {
    const size = CHART_DEFAULT_SIZE[w.chartType];
    if (cursorX + size.w > 12) {
      cursorX = 0;
      cursorY += rowHeight;
      rowHeight = 0;
    }
    positions.push({
      i: w.id,
      x: cursorX,
      y: cursorY,
      w: size.w,
      h: size.h,
    });
    cursorX += size.w;
    rowHeight = Math.max(rowHeight, size.h);
  }
  return positions;
}
