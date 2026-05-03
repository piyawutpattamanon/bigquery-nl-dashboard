"use client";

import { create } from "zustand";
import type { ChatMessage, DashboardConfig, Widget } from "@/types";
import { defaultLayoutFor } from "@/lib/chartDefaults";

type ChatStore = {
  messages: ChatMessage[];
  isAiResponding: boolean;
  draft: DashboardConfig | null;

  addMessage: (msg: ChatMessage) => void;
  appendToLastAssistant: (delta: string) => void;
  setAiResponding: (v: boolean) => void;
  ensureDraft: () => DashboardConfig;
  patchDraft: (patch: Partial<DashboardConfig>) => void;
  upsertWidget: (widget: Widget) => void;
  setDraft: (draft: DashboardConfig | null) => void;
  updateWidget: (widgetId: string, partial: Partial<Widget>) => void;
  updateLayout: (layout: DashboardConfig["layout"]) => void;
  resetSession: () => void;
};

function makeEmptyDraft(): DashboardConfig {
  return {
    id: `draft_${Math.random().toString(36).slice(2, 9)}`,
    title: "Untitled Dashboard",
    createdAt: new Date().toISOString(),
    widgets: [],
    layout: [],
  };
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isAiResponding: false,
  draft: null,

  addMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),

  appendToLastAssistant: (delta) =>
    set((s) => {
      const msgs = [...s.messages];
      for (let i = msgs.length - 1; i >= 0; i--) {
        if (msgs[i].role === "assistant") {
          msgs[i] = { ...msgs[i], content: msgs[i].content + delta };
          break;
        }
      }
      return { messages: msgs };
    }),

  setAiResponding: (v) => set({ isAiResponding: v }),

  ensureDraft: () => {
    const cur = get().draft;
    if (cur) return cur;
    const next = makeEmptyDraft();
    set({ draft: next });
    return next;
  },

  patchDraft: (patch) =>
    set((s) => ({
      draft: s.draft ? { ...s.draft, ...patch } : { ...makeEmptyDraft(), ...patch },
    })),

  upsertWidget: (widget) =>
    set((s) => {
      const draft = s.draft ?? makeEmptyDraft();
      const existing = draft.widgets.findIndex((w) => w.id === widget.id);
      const widgets =
        existing >= 0
          ? draft.widgets.map((w, i) => (i === existing ? widget : w))
          : [...draft.widgets, widget];
      const layout = defaultLayoutFor(widgets);
      return { draft: { ...draft, widgets, layout } };
    }),

  setDraft: (draft) => set({ draft }),

  updateWidget: (widgetId, partial) =>
    set((s) => {
      if (!s.draft) return s;
      const widgets = s.draft.widgets.map((w) =>
        w.id === widgetId ? { ...w, ...partial } : w,
      );
      return { draft: { ...s.draft, widgets } };
    }),

  updateLayout: (layout) =>
    set((s) => (s.draft ? { draft: { ...s.draft, layout } } : s)),

  resetSession: () =>
    set({ messages: [], isAiResponding: false, draft: null }),
}));
