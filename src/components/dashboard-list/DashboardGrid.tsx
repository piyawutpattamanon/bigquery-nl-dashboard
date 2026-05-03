"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { useDashboardStore } from "@/store/dashboardStore";
import { DashboardCard } from "./DashboardCard";
import { EmptyState } from "./EmptyState";
import { Card } from "@/components/ui/Card";

export function DashboardGrid() {
  const [hydrated, setHydrated] = useState(false);
  const dashboards = useDashboardStore((s) => s.dashboards);

  useEffect(() => setHydrated(true), []);

  if (!hydrated) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="h-56 animate-pulse bg-white" />
        ))}
      </div>
    );
  }

  if (dashboards.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {dashboards.map((d) => (
        <DashboardCard key={d.id} dashboard={d} />
      ))}
      <Link
        href="/new"
        className="flex min-h-[232px] items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white/50 text-slate-500 transition hover:border-indigo-400 hover:bg-indigo-50/40 hover:text-indigo-700"
      >
        <div className="flex flex-col items-center gap-2 text-sm font-medium">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm">
            <Plus size={18} />
          </div>
          New Dashboard
        </div>
      </Link>
    </div>
  );
}
