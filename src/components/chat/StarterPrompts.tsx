"use client";

import { Sparkles } from "lucide-react";

const PROMPTS = [
  "Show me daily sales for the last 30 days",
  "Top 5 selling products last week",
  "Revenue breakdown by branch",
  "When are our peak hours?",
];

export function StarterPrompts({
  onPick,
}: {
  onPick: (text: string) => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
        <Sparkles size={22} />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Let&apos;s build a dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Describe what you want to see, or try one of these:
        </p>
      </div>
      <div className="mt-2 grid w-full max-w-md grid-cols-1 gap-2 sm:grid-cols-2">
        {PROMPTS.map((p) => (
          <button
            key={p}
            onClick={() => onPick(p)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-sm text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50"
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
