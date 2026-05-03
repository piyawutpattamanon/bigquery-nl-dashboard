"use client";

import { useCallback } from "react";
import { useChatStore } from "@/store/chatStore";
import { streamChat } from "@/lib/api";
import { uid } from "@/lib/utils";
import { MessageThread } from "./MessageThread";
import { ChatInput } from "./ChatInput";
import { StarterPrompts } from "./StarterPrompts";

export function ChatPanel() {
  const messages = useChatStore((s) => s.messages);
  const addMessage = useChatStore((s) => s.addMessage);
  const appendToLastAssistant = useChatStore((s) => s.appendToLastAssistant);
  const isAiResponding = useChatStore((s) => s.isAiResponding);
  const setAiResponding = useChatStore((s) => s.setAiResponding);
  const ensureDraft = useChatStore((s) => s.ensureDraft);
  const patchDraft = useChatStore((s) => s.patchDraft);
  const upsertWidget = useChatStore((s) => s.upsertWidget);

  const onSend = useCallback(
    async (text: string) => {
      ensureDraft();
      const userMsg = {
        id: uid("m"),
        role: "user" as const,
        content: text,
        timestamp: new Date().toISOString(),
      };
      addMessage(userMsg);

      const assistantMsg = {
        id: uid("m"),
        role: "assistant" as const,
        content: "",
        timestamp: new Date().toISOString(),
      };
      addMessage(assistantMsg);

      const history = [...useChatStore.getState().messages].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      setAiResponding(true);
      try {
        await streamChat(history, (ev) => {
          if (ev.type === "text") {
            appendToLastAssistant(ev.delta);
          } else if (ev.type === "config") {
            patchDraft(ev.patch);
          } else if (ev.type === "widget") {
            upsertWidget(ev.widget);
          } else if (ev.type === "error") {
            appendToLastAssistant(`\n\n⚠️ ${ev.message}`);
          }
        });
      } catch (err) {
        appendToLastAssistant(
          `\n\n⚠️ Something went wrong: ${err instanceof Error ? err.message : "unknown"}`,
        );
      } finally {
        setAiResponding(false);
      }
    },
    [
      ensureDraft,
      addMessage,
      appendToLastAssistant,
      setAiResponding,
      patchDraft,
      upsertWidget,
    ],
  );

  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <StarterPrompts onPick={onSend} />
        ) : (
          <MessageThread messages={messages} isAiResponding={isAiResponding} />
        )}
      </div>
      <ChatInput onSend={onSend} disabled={isAiResponding} />
    </div>
  );
}
