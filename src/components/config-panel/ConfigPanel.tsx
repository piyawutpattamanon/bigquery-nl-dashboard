"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, LayoutDashboard } from "lucide-react";
import { useChatStore } from "@/store/chatStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { WidgetConfigCard } from "./WidgetConfigCard";

export function ConfigPanel() {
  const router = useRouter();
  const draft = useChatStore((s) => s.draft);
  const patchDraft = useChatStore((s) => s.patchDraft);
  const updateWidget = useChatStore((s) => s.updateWidget);
  const isAiResponding = useChatStore((s) => s.isAiResponding);

  const canPreview = draft && draft.widgets.length > 0 && !isAiResponding;

  return (
    <div className="flex h-full flex-col bg-slate-50">
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 px-6 py-4 backdrop-blur">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
          <LayoutDashboard size={14} />
          Dashboard Config
        </div>
        <Input
          value={draft?.title ?? ""}
          onChange={(e) => patchDraft({ title: e.target.value })}
          placeholder="Dashboard title"
          className="mt-2 border-0 bg-transparent px-0 text-xl font-semibold shadow-none focus:ring-0"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {!draft || draft.widgets.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/70 p-8 text-center">
            <LayoutDashboard size={22} className="mb-2 text-slate-400" />
            <div className="text-sm font-medium text-slate-700">
              No widgets yet
            </div>
            <p className="mt-1 max-w-xs text-xs text-slate-500">
              Ask the AI a question about your data — widgets will appear here
              as it reasons through the request.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {draft.widgets.map((w, i) => (
              <WidgetConfigCard
                key={w.id}
                widget={w}
                index={i}
                onChange={(partial) => updateWidget(w.id, partial)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 bg-white p-4">
        <Button
          className="w-full"
          disabled={!canPreview}
          onClick={() => router.push("/new/preview")}
        >
          Preview Dashboard
          <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
