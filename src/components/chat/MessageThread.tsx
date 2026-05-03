"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage } from "@/types";
import { MessageBubble } from "./MessageBubble";

export function MessageThread({
  messages,
  isAiResponding,
}: {
  messages: ChatMessage[];
  isAiResponding: boolean;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isAiResponding]);

  return (
    <div className="flex flex-col gap-4 px-6 py-4">
      {messages.map((m, i) => {
        const isLast = i === messages.length - 1;
        const streaming = isAiResponding && isLast && m.role === "assistant";
        return (
          <MessageBubble key={m.id} message={m} isStreaming={streaming} />
        );
      })}
      <div ref={endRef} />
    </div>
  );
}
