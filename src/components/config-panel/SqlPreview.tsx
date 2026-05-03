"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Code2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function SqlPreview({ sql }: { sql: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-md border border-slate-200">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-1.5 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-600 hover:bg-slate-100"
      >
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        <Code2 size={14} className="text-slate-400" />
        SQL
      </button>
      <pre
        className={cn(
          "overflow-x-auto bg-slate-900 px-3 py-2 text-xs leading-relaxed text-slate-100",
          !open && "hidden",
        )}
      >
        <code>{sql}</code>
      </pre>
    </div>
  );
}
