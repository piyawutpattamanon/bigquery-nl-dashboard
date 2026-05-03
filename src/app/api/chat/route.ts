import { NextRequest } from "next/server";
import { planDashboard, type ChatTurn } from "@/lib/gemini";
import type { ChatStreamEvent, Widget } from "@/types";

export const runtime = "nodejs";
export const maxDuration = 60;

type ChatRequest = {
  messages: { role: "user" | "assistant"; content: string }[];
};

function sseEvent(data: ChatStreamEvent): string {
  return `data: ${JSON.stringify(data)}\n\n`;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as ChatRequest;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (ev: ChatStreamEvent) =>
        controller.enqueue(encoder.encode(sseEvent(ev)));

      try {
        const turns: ChatTurn[] = body.messages.filter(
          (m) => m.content && m.content.trim().length > 0,
        );
        if (turns.length === 0) {
          send({ type: "error", message: "No user message provided" });
          controller.close();
          return;
        }

        const plan = await planDashboard(turns);

        send({ type: "config", patch: { title: plan.title } });
        await sleep(80);

        const words = plan.narration.split(/(\s+)/);
        for (const w of words) {
          if (!w) continue;
          send({ type: "text", delta: w });
          await sleep(18);
        }

        for (const w of plan.widgets) {
          const widget: Widget = {
            id: w.id,
            name: w.name,
            chartType: w.chartType,
            sql: w.sql,
            dimensions: w.dimensions ?? [],
            measures: w.measures ?? [],
            filters: [],
            chartSettings: {},
          };
          await sleep(200);
          send({ type: "widget", widget });
        }

        await sleep(80);
        send({ type: "done" });
        controller.close();
      } catch (err) {
        const message = err instanceof Error ? err.message : "unknown error";
        send({ type: "error", message });
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
