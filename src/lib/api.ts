import type { ChatMessage, ChatStreamEvent, QueryResult } from "@/types";

export async function streamChat(
  messages: Pick<ChatMessage, "role" | "content">[],
  onEvent: (ev: ChatStreamEvent) => void,
  signal?: AbortSignal,
): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal,
  });
  if (!res.ok || !res.body) {
    throw new Error(`chat request failed: ${res.status}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    // SSE events separated by blank lines
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const line = part.split("\n").find((l) => l.startsWith("data: "));
      if (!line) continue;
      const json = line.slice(6);
      try {
        const event = JSON.parse(json) as ChatStreamEvent;
        onEvent(event);
      } catch {
        // ignore malformed chunks
      }
    }
  }
}

export async function runQuery(
  widgetId: string,
  sql: string,
): Promise<QueryResult> {
  const res = await fetch("/api/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ widgetId, sql }),
  });
  if (!res.ok) throw new Error(`query failed: ${res.status}`);
  return (await res.json()) as QueryResult;
}
