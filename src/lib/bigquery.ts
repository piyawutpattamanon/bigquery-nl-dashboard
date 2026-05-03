import { BigQuery } from "@google-cloud/bigquery";
import { BQ_DATASET, BQ_LOCATION, BQ_PROJECT } from "./schema-context";
import type { QueryResult } from "@/types";

const MAX_ROWS = 10_000;
const MAX_BYTES_BILLED = 200 * 1024 * 1024; // 200 MiB per query

let cached: BigQuery | null = null;
function client(): BigQuery {
  if (!cached) cached = new BigQuery({ projectId: BQ_PROJECT });
  return cached;
}

function sanitizeSql(raw: string): string {
  const trimmed = raw.trim().replace(/;+\s*$/, "");
  const first = trimmed.slice(0, 6).toUpperCase();
  if (first !== "SELECT" && !trimmed.toUpperCase().startsWith("WITH ")) {
    throw new Error("Only SELECT/WITH queries are allowed.");
  }
  return trimmed;
}

function unwrapValue(v: unknown): unknown {
  if (v === null || v === undefined) return v;
  if (typeof v === "object") {
    const obj = v as { value?: unknown };
    if ("value" in obj && typeof obj.value === "string") return obj.value;
    if (v instanceof Date) return v.toISOString();
  }
  return v;
}

function normalizeRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) out[k] = unwrapValue(v);
  return out;
}

export async function runQuery(widgetId: string, sql: string): Promise<QueryResult> {
  let safeSql: string;
  try {
    safeSql = sanitizeSql(sql);
  } catch (e) {
    return { widgetId, columns: [], rows: [], error: (e as Error).message };
  }

  try {
    const [job] = await client().createQueryJob({
      query: safeSql,
      location: BQ_LOCATION,
      defaultDataset: { projectId: BQ_PROJECT, datasetId: BQ_DATASET },
      useLegacySql: false,
      maximumBytesBilled: String(MAX_BYTES_BILLED),
    });
    const [rows] = await job.getQueryResults({ maxResults: MAX_ROWS });

    const normalized = rows.map((r) => normalizeRow(r as Record<string, unknown>));
    const columns = normalized.length > 0 ? Object.keys(normalized[0]) : [];
    return { widgetId, columns, rows: normalized };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "query failed";
    return { widgetId, columns: [], rows: [], error: msg };
  }
}
