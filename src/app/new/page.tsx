"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/layout/AppHeader";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { ConfigPanel } from "@/components/config-panel/ConfigPanel";
import { Button } from "@/components/ui/Button";

export default function NewDashboardPage() {
  return (
    <div className="flex h-screen flex-col">
      <AppHeader>
        <Link href="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft size={16} />
            Dashboards
          </Button>
        </Link>
      </AppHeader>
      <div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="border-r border-slate-200 overflow-hidden">
          <ChatPanel />
        </div>
        <div className="overflow-hidden">
          <ConfigPanel />
        </div>
      </div>
    </div>
  );
}
