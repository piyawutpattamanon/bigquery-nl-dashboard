import Link from "next/link";
import { Plus } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { DashboardGrid } from "@/components/dashboard-list/DashboardGrid";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <AppHeader>
        <Link href="/new">
          <Button>
            <Plus size={16} />
            New Dashboard
          </Button>
        </Link>
      </AppHeader>
      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Your Dashboards
          </h1>
          <p className="text-sm text-slate-500">
            Ask a question — get a dashboard. Pick one below or start a new
            conversation.
          </p>
        </div>
        <DashboardGrid />
      </main>
    </div>
  );
}
