"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import type { QueryResult, Widget } from "@/types";
import { CHART_COLORS } from "@/lib/chartDefaults";
import { formatBaht } from "@/lib/utils";

function formatValue(v: unknown, isCurrency: boolean): string {
  if (typeof v === "number") {
    if (isCurrency) return formatBaht(v);
    return new Intl.NumberFormat().format(v);
  }
  return String(v ?? "");
}

function looksLikeCurrency(widget: Widget): boolean {
  const joined = widget.measures.join(" ").toLowerCase();
  return (
    widget.chartSettings.valueFormat === "THB" ||
    joined.includes("total_amount") ||
    joined.includes("revenue")
  );
}

export function ChartRenderer({
  widget,
  data,
}: {
  widget: Widget;
  data: QueryResult;
}) {
  if (data.error) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-red-600">
        {data.error}
      </div>
    );
  }
  const isCurrency = looksLikeCurrency(widget);

  if (widget.chartType === "kpi") {
    const row = data.rows[0] ?? {};
    // pick the numeric column
    const numericCol =
      data.columns.find((c) => typeof row[c] === "number") ??
      data.columns[data.columns.length - 1];
    const labelCol = data.columns.find((c) => c !== numericCol);
    const value = row[numericCol];
    const label = labelCol ? row[labelCol] : null;
    return (
      <div className="flex h-full flex-col justify-center px-6">
        {label != null && (
          <div className="text-sm text-slate-500">{String(label)}</div>
        )}
        <div className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
          {formatValue(value, isCurrency)}
        </div>
      </div>
    );
  }

  if (widget.chartType === "table") {
    return (
      <div className="h-full overflow-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {data.columns.map((c) => (
                <th key={c} className="border-b border-slate-200 px-3 py-2">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row, i) => (
              <tr
                key={i}
                className="border-b border-slate-100 hover:bg-slate-50"
              >
                {data.columns.map((c) => (
                  <td key={c} className="px-3 py-2 text-slate-700">
                    {formatValue(
                      row[c],
                      isCurrency && c.toLowerCase().includes("amount"),
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const [dimCol, ...rest] = data.columns;
  const seriesCols = rest;

  if (widget.chartType === "pie") {
    const valueCol = seriesCols[0];
    return (
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data.rows}
            dataKey={valueCol}
            nameKey={dimCol}
            innerRadius="45%"
            outerRadius="75%"
            paddingAngle={2}
          >
            {data.rows.map((_, i) => (
              <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(v) => formatValue(v, isCurrency)}
          />
          <Legend verticalAlign="bottom" height={28} iconSize={10} />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (widget.chartType === "line") {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data.rows}
          margin={{ top: 8, right: 16, bottom: 8, left: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
          <XAxis
            dataKey={dimCol}
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) =>
              isCurrency
                ? new Intl.NumberFormat("en-US", {
                    notation: "compact",
                  }).format(v)
                : String(v)
            }
          />
          <Tooltip
            formatter={(v) => formatValue(v, isCurrency)}
            contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
          />
          {seriesCols.length > 1 && (
            <Legend verticalAlign="top" height={28} iconSize={10} />
          )}
          {seriesCols.map((s, i) => (
            <Line
              key={s}
              type="monotone"
              dataKey={s}
              stroke={CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={2}
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    );
  }

  const horizontal = widget.chartType === "horizontal_bar";
  const valueCol = seriesCols[0];
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data.rows}
        layout={horizontal ? "vertical" : "horizontal"}
        margin={{ top: 8, right: 16, bottom: 8, left: horizontal ? 20 : 4 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
        {horizontal ? (
          <>
            <XAxis
              type="number"
              tick={{ fontSize: 12, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) =>
                isCurrency
                  ? new Intl.NumberFormat("en-US", {
                      notation: "compact",
                    }).format(v)
                  : String(v)
              }
            />
            <YAxis
              type="category"
              dataKey={dimCol}
              tick={{ fontSize: 12, fill: "#64748b" }}
              tickLine={false}
              width={90}
            />
          </>
        ) : (
          <>
            <XAxis
              dataKey={dimCol}
              tick={{ fontSize: 12, fill: "#64748b" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: "#64748b" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) =>
                isCurrency
                  ? new Intl.NumberFormat("en-US", {
                      notation: "compact",
                    }).format(v)
                  : String(v)
              }
            />
          </>
        )}
        <Tooltip
          formatter={(v) => formatValue(v, isCurrency)}
          contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
        />
        <Bar dataKey={valueCol} radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}>
          {data.rows.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
