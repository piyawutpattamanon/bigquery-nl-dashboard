"use client";

import Link from "next/link";
import { Sparkles, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
        <Sparkles size={22} />
      </div>
      <h2 className="text-lg font-semibold text-slate-900">
        No dashboards yet
      </h2>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        Ask the AI a question about your sales data and it will build a
        dashboard for you in seconds.
      </p>
      <Link href="/new" className="mt-5">
        <Button>
          <Plus size={16} />
          Create your first dashboard
        </Button>
      </Link>
    </div>
  );
}
