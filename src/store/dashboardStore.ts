"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { DashboardConfig } from "@/types";

type DashboardStore = {
  dashboards: DashboardConfig[];
  saveDashboard: (config: DashboardConfig) => void;
  getDashboard: (id: string) => DashboardConfig | undefined;
  deleteDashboard: (id: string) => void;
};

const SEED: DashboardConfig[] = [
  {
    id: "seed_daily_sales",
    title: "Daily Sales Overview",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    widgets: [
      {
        id: "w_revenue_day",
        name: "Revenue by Day",
        chartType: "bar",
        sql: "SELECT order_date, SUM(total_amount) AS revenue FROM orders GROUP BY order_date ORDER BY order_date",
        dimensions: ["order_date"],
        measures: ["SUM(total_amount)"],
        filters: [],
        chartSettings: { valueFormat: "THB" },
      },
      {
        id: "w_total_revenue",
        name: "Total Revenue (30d)",
        chartType: "kpi",
        sql: "SELECT SUM(total_amount) AS revenue FROM orders WHERE order_date >= CURRENT_DATE - INTERVAL 30 DAY",
        dimensions: [],
        measures: ["SUM(total_amount)"],
        filters: [],
        chartSettings: { valueFormat: "THB" },
      },
      {
        id: "w_top_products",
        name: "Top Products",
        chartType: "horizontal_bar",
        sql: "SELECT p.name, SUM(oi.qty) AS qty FROM order_items oi JOIN products p ON oi.product_id = p.id GROUP BY p.name ORDER BY qty DESC LIMIT 5",
        dimensions: ["product_name"],
        measures: ["SUM(qty)"],
        filters: [],
        chartSettings: {},
      },
    ],
    layout: [
      { i: "w_total_revenue", x: 0, y: 0, w: 3, h: 4 },
      { i: "w_revenue_day", x: 3, y: 0, w: 9, h: 8 },
      { i: "w_top_products", x: 0, y: 8, w: 6, h: 8 },
    ],
  },
  {
    id: "seed_branch_perf",
    title: "Branch Performance",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    widgets: [
      {
        id: "w_branch_revenue",
        name: "Revenue by Branch",
        chartType: "pie",
        sql: "SELECT b.name, SUM(o.total_amount) AS revenue FROM orders o JOIN branches b ON o.branch_id = b.id GROUP BY b.name",
        dimensions: ["branch_name"],
        measures: ["SUM(total_amount)"],
        filters: [],
        chartSettings: {},
      },
      {
        id: "w_branch_trend",
        name: "Monthly Trend",
        chartType: "line",
        sql: "SELECT DATE_TRUNC('month', order_date) AS month, SUM(total_amount) AS revenue FROM orders GROUP BY month ORDER BY month",
        dimensions: ["month"],
        measures: ["SUM(total_amount)"],
        filters: [],
        chartSettings: { valueFormat: "THB" },
      },
    ],
    layout: [
      { i: "w_branch_revenue", x: 0, y: 0, w: 4, h: 8 },
      { i: "w_branch_trend", x: 4, y: 0, w: 8, h: 8 },
    ],
  },
];

export const useDashboardStore = create<DashboardStore>()(
  persist(
    (set, get) => ({
      dashboards: SEED,
      saveDashboard: (config) =>
        set((s) => {
          const existing = s.dashboards.findIndex((d) => d.id === config.id);
          if (existing >= 0) {
            const next = [...s.dashboards];
            next[existing] = config;
            return { dashboards: next };
          }
          return { dashboards: [config, ...s.dashboards] };
        }),
      getDashboard: (id) => get().dashboards.find((d) => d.id === id),
      deleteDashboard: (id) =>
        set((s) => ({ dashboards: s.dashboards.filter((d) => d.id !== id) })),
    }),
    {
      name: "pos-chat-dashboards",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
