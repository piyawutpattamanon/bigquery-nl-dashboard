import { NextRequest, NextResponse } from "next/server";
import { runQuery } from "@/lib/bigquery";

export const runtime = "nodejs";
export const maxDuration = 60;

type QueryRequest = {
  widgetId: string;
  sql: string;
};

export async function POST(req: NextRequest) {
  const body = (await req.json()) as QueryRequest;
  if (!body.widgetId || !body.sql) {
    return NextResponse.json(
      { widgetId: body.widgetId ?? "", columns: [], rows: [], error: "widgetId and sql required" },
      { status: 400 },
    );
  }
  const result = await runQuery(body.widgetId, body.sql);
  return NextResponse.json(result);
}
