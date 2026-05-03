import { GoogleGenAI } from "@google/genai";
import {
  BQ_PROJECT,
  PLAN_RESPONSE_SCHEMA,
  SYSTEM_INSTRUCTION,
  type DashboardPlan,
} from "./schema-context";

const VERTEX_LOCATION = process.env.GEMINI_LOCATION ?? "global";
const PLAN_MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-pro";

let cached: GoogleGenAI | null = null;
function client(): GoogleGenAI {
  if (!cached) {
    cached = new GoogleGenAI({
      vertexai: true,
      project: BQ_PROJECT,
      location: VERTEX_LOCATION,
    });
  }
  return cached;
}

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function planDashboard(messages: ChatTurn[]): Promise<DashboardPlan> {
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const response = await client().models.generateContent({
    model: PLAN_MODEL,
    contents,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseJsonSchema: PLAN_RESPONSE_SCHEMA,
      temperature: 0.3,
    },
  });

  const text = response.text;
  if (!text) throw new Error("Gemini returned empty response");

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (e) {
    throw new Error(
      `Gemini response was not valid JSON: ${(e as Error).message}\n${text.slice(0, 500)}`,
    );
  }

  const plan = parsed as DashboardPlan;
  if (!plan.title || !Array.isArray(plan.widgets) || plan.widgets.length === 0) {
    throw new Error("Gemini plan missing title or widgets");
  }
  return plan;
}
