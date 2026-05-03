# BigQuery NL Dashboard

Natural-language dashboard builder for BigQuery. Users describe what they want
to see ("top products this month", "peak hours by branch"), the LLM plans a set
of widgets with SQL + chart specs, and the frontend renders a draggable,
resizable dashboard that can be saved and re-opened.

A working demo of an AI-driven *reporting* surface — instead of a chatbot that
talks back, the chat output **is** the dashboard.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Zustand for state, `zustand/middleware` persist for saved dashboards
- Recharts (bar / line / pie / KPI) + react-grid-layout (drag/resize canvas)
- BigQuery Standard SQL as the query backend
- Server-Sent Events for streaming the chat → widget plan

## How it works

```
user prompt
   │
   ▼
/api/chat (SSE)
   │  emits: text → config → widget* → done
   ▼
chatStore (Zustand) builds a DashboardPlan
   │
   ▼
preview page renders each widget by:
   POST /api/query  { sql }  →  rows  →  ChartRenderer
   │
   ▼
save  →  dashboardStore (localStorage)  →  /dashboards/[id]
```

The schema context the LLM sees lives in [`src/lib/schema-context.ts`](src/lib/schema-context.ts) —
a single string describing the BigQuery tables, dialect quirks (timezone-as-UTC
trap, BigQuery date functions), and unit conventions. This keeps prompt
engineering centralised and lets you point the same UI at a different schema
by swapping one file.

## Routes

| Path                | Purpose                                        |
|---------------------|------------------------------------------------|
| `/`                 | Dashboard list — seeded with example boards    |
| `/new`              | Chat + live config panel (50/50 split)         |
| `/new/preview`      | Drag-and-resize dashboard canvas before save   |
| `/dashboards/[id]`  | Read-only view of a saved dashboard            |

## SSE event shape

The chat route streams a typed event sequence the frontend incrementally folds
into a `DashboardPlan`:

```ts
type ChatEvent =
  | { type: 'text';   delta: string }       // assistant message tokens
  | { type: 'config'; layout: GridLayout }  // overall dashboard config
  | { type: 'widget'; widget: WidgetPlan }  // one widget at a time
  | { type: 'done' }
  | { type: 'error'; message: string };
```

This shape is the integration boundary: swap the underlying LLM (Claude,
Gemini, GPT) without touching the frontend.

## Demo mode

The repo ships with **fake** `/api/chat` and `/api/query` routes so it runs
end-to-end with no API keys:

- `/api/chat` — keyword-matches the prompt to a pre-built scenario (top
  products, branch comparison, peak hours, daily sales) and replays a realistic
  SSE stream.
- `/api/query` — returns synthetic rows keyed by the widget's SQL shape (KPI,
  time series, top-N, pie-by-category) with 250–750 ms latency to mimic
  network behaviour.

Replace either route with a real LLM / BigQuery call without changing the UI.

## Run

```bash
npm install
npm run dev
# http://localhost:3000
```

## Layout

```
src/
├── app/
│   ├── page.tsx                  # Dashboard list
│   ├── new/page.tsx              # Chat + config
│   ├── new/preview/page.tsx      # Editable canvas
│   ├── dashboards/[id]/page.tsx  # Saved dashboard
│   └── api/{chat,query}/route.ts # Fake APIs (replace with real)
├── components/
│   ├── chat/                     # ChatPanel, MessageThread, Starters
│   ├── config-panel/             # WidgetConfigCard, SqlPreview
│   ├── preview/                  # DashboardCanvas, ChartRenderer
│   └── ui/                       # Button, Card, Input, Badge
├── store/
│   ├── chatStore.ts              # in-progress session
│   └── dashboardStore.ts         # saved dashboards (localStorage)
├── lib/
│   ├── api.ts                    # streamChat, runQuery
│   ├── schema-context.ts         # BigQuery schema prompt
│   ├── fake-ai.ts                # intent → scenario matcher
│   └── fake-query.ts             # SQL → synthetic rows
└── types/index.ts
```
