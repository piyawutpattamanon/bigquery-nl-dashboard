"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import { useChatStore } from "@/store/chatStore";
import { useDashboardStore } from "@/store/dashboardStore";
import { AppHeader } from "@/components/layout/AppHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DashboardCanvas } from "@/components/preview/DashboardCanvas";

export default function PreviewPage() {
  const router = useRouter();
  const draft = useChatStore((s) => s.draft);
  const patchDraft = useChatStore((s) => s.patchDraft);
  const updateLayout = useChatStore((s) => s.updateLayout);
  const resetSession = useChatStore((s) => s.resetSession);
  const saveDashboard = useDashboardStore((s) => s.saveDashboard);

  useEffect(() => {
    if (!draft || draft.widgets.length === 0) {
      router.replace("/new");
    }
  }, [draft, router]);

  if (!draft) return null;

  const handleSave = () => {
    const toSave = {
      ...draft,
      id: draft.id.startsWith("draft_") ? `dash_${Date.now()}` : draft.id,
      createdAt: new Date().toISOString(),
    };
    saveDashboard(toSave);
    toast.success("Dashboard saved");
    resetSession();
    router.push("/");
  };

  return (
    <div className="min-h-screen">
      <AppHeader />
      <div className="sticky top-14 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-6 py-3">
          <Link href="/new">
            <Button variant="ghost" size="sm">
              <ArrowLeft size={16} />
              Back to Chat
            </Button>
          </Link>
          <Input
            value={draft.title}
            onChange={(e) => patchDraft({ title: e.target.value })}
            className="max-w-md border-0 bg-transparent text-lg font-semibold shadow-none focus:ring-0"
          />
          <div className="ml-auto">
            <Button onClick={handleSave}>
              <Save size={16} />
              Save Dashboard
            </Button>
          </div>
        </div>
      </div>
      <main className="mx-auto max-w-[1400px] px-4 py-6">
        <DashboardCanvas
          config={draft}
          editable
          onLayoutChange={updateLayout}
        />
      </main>
    </div>
  );
}
