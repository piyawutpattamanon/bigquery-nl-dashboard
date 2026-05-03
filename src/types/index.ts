export type ChartType =
  | "bar"
  | "line"
  | "pie"
  | "kpi"
  | "table"
  | "horizontal_bar";

export type Filter = {
  column: string;
  operator: "=" | "!=" | ">" | "<" | "IN" | "BETWEEN";
  value: string | string[];
};

export type ChartSettings = {
  xAxisLabel?: string;
  yAxisLabel?: string;
  colors?: string[];
  showLegend?: boolean;
  showGrid?: boolean;
  valueFormat?: string;
  aggregation?: "sum" | "avg" | "count" | "max" | "min";
};

export type Widget = {
  id: string;
  name: string;
  chartType: ChartType;
  sql: string;
  dimensions: string[];
  measures: string[];
  filters: Filter[];
  chartSettings: ChartSettings;
};

export type GridPosition = {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

export type DashboardConfig = {
  id: string;
  title: string;
  createdAt: string;
  widgets: Widget[];
  layout: GridPosition[];
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

export type QueryResult = {
  widgetId: string;
  columns: string[];
  rows: Record<string, unknown>[];
  error?: string;
};

export type ChatStreamEvent =
  | { type: "text"; delta: string }
  | { type: "config"; patch: Partial<DashboardConfig> }
  | { type: "widget"; widget: Widget }
  | { type: "done" }
  | { type: "error"; message: string };
