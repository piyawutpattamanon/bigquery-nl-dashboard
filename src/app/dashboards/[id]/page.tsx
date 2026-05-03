"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useDashboardStore } from "@/store/dashboardStore";
import { AppHeader } from "@/components/layout/AppHeader";
import { Button } from "@/components/ui/Button";
import { DashboardCanvas } from "@/components/preview/DashboardCanvas";
import type { DashboardConfig } from "@/types";
import { formatRelativeDate } from "@/lib/utils";

export default function DashboardViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const getDashboard = useDashboardStore((s) => s.getDashboard);
  const deleteDashboard = useDashboardStore((s) => s.deleteDashboard);
  const [dashboard, setDashboard] = useState<DashboardConfig | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    setDashboard(getDashboard(id) ?? null);
  }, [id, getDashboard]);

  if (!hydrated) return null;

  if (!dashboard) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="mx-auto max-w-xl px-6 py-16 text-center">
          <h1 className="text-lg font-semibold text-slate-900">
            Dashboard not found
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            It may have been deleted or not yet saved in this browser.
          </p>
          <Link href="/" className="mt-5 inline-block">
            <Button variant="outline">
              <ArrowLeft size={16} />
              Back to Dashboards
            </Button>
          </Link>
        </main>
      </div>
    );
  }

  const handleDelete = () => {
    deleteDashboard(dashboard.id);
    toast.success("Dashboard deleted");
    router.push("/");
  };

  return (
    <div className="min-h-screen">
      <AppHeader />
      <div className="sticky top-14 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-6 py-3">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft size={16} />
              Dashboards
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="truncate text-lg font-semibold text-slate-900">
              {dashboard.title}
            </div>
            <div className="text-xs text-slate-500">
              Updated {formatRelativeDate(dashboard.createdAt)} ·{" "}
              {dashboard.widgets.length} widget
              {dashboard.widgets.length === 1 ? "" : "s"}
            </div>
          </div>
          <div className="ml-auto">
            <Button variant="ghost" size="sm" onClick={handleDelete}>
              <Trash2 size={16} />
              Delete
            </Button>
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-[1400px] px-4 py-6">
        <DashboardCanvas config={dashboard} />
      </main>
    </div>
  );
}
