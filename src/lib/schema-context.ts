export const BQ_PROJECT = process.env.GOOGLE_CLOUD_PROJECT ?? "your-gcp-project";
export const BQ_DATASET = process.env.BIGQUERY_DATASET ?? "pos_demo";
export const BQ_LOCATION = process.env.BIGQUERY_LOCATION ?? "asia-southeast1";

export const SCHEMA_TEXT = `Database: BigQuery dataset \`${BQ_PROJECT}.${BQ_DATASET}\` (Thai coffee-shop POS demo, 12 months of data).
Dialect: BigQuery Standard SQL. Queries run with defaultDataset set, so unqualified table names work (e.g. \`FROM orders\`).

Tables:

branches(branch_id INT64, name_en STRING, name_th STRING, district STRING, opened_at DATE)
  — 3 rows. Branches: Silom, Sukhumvit, Chatuchak.

categories(category_id INT64, name_en STRING, name_th STRING)
  — 4 rows: Coffee, Tea, Pastry, Cold Drinks.

products(product_id INT64, category_id INT64, name_en STRING, name_th STRING, price FLOAT64, cost FLOAT64, is_active BOOL)
  — 27 rows. name_en examples: "Iced Latte", "Cappuccino", "Americano", "Matcha Latte".

staff(staff_id INT64, branch_id INT64, name STRING, role STRING)

orders(order_id INT64, branch_id INT64, staff_id INT64, order_type STRING, status STRING, opened_at TIMESTAMP, closed_at TIMESTAMP, total_amount FLOAT64)
  — order_type ∈ {'dine-in','takeaway'}. status ∈ {'paid','cancelled'}. ~175K rows over 12 months.

order_items(item_id INT64, order_id INT64, product_id INT64, quantity INT64, unit_price FLOAT64, discount_amount FLOAT64, note STRING)

payments(payment_id INT64, order_id INT64, method STRING, amount FLOAT64, paid_at TIMESTAMP)
  — method ∈ {'cash','card','QR'}.

Timezone note — IMPORTANT:
  All TIMESTAMP columns (opened_at, closed_at, paid_at) store Bangkok local wall-clock time as-if-UTC.
  So EXTRACT(HOUR FROM opened_at) returns the local Bangkok hour directly — do NOT apply AT TIME ZONE.
  DATE(opened_at) returns the local date directly.

Currency: Thai Baht (THB). Product prices roughly ฿45–฿120. A typical order is ฿80–฿300.

BigQuery dialect reminders:
  - CURRENT_DATE() returns today (as DATE).
  - Date math: DATE_SUB(CURRENT_DATE(), INTERVAL 30 DAY), not CURRENT_DATE - INTERVAL 30 DAY.
  - DATE_TRUNC takes (date_expr, part): DATE_TRUNC(DATE(opened_at), MONTH).
  - EXTRACT(HOUR FROM ts), EXTRACT(DAYOFWEEK FROM ts), etc.
  - String concat uses CONCAT() or ||.
`;

export type WidgetPlan = {
  id: string;
  name: string;
  chartType: "bar" | "line" | "pie" | "kpi" | "table" | "horizontal_bar";
  sql: string;
  dimensions: string[];
  measures: string[];
};

export type DashboardPlan = {
  title: string;
  narration: string;
  widgets: WidgetPlan[];
};

export const PLAN_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "Short dashboard title (3–6 words).",
    },
    narration: {
      type: "string",
      description:
        "2–4 sentences in the user's language explaining what the dashboard shows and why you chose these widgets. Conversational, not technical.",
    },
    widgets: {
      type: "array",
      minItems: 1,
      maxItems: 4,
      items: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Stable slug like 'w_revenue_by_day'. Lowercase, underscores.",
          },
          name: { type: "string", description: "Widget title (3–6 words)." },
          chartType: {
            type: "string",
            enum: ["bar", "line", "pie", "kpi", "table", "horizontal_bar"],
          },
          sql: {
            type: "string",
            description:
              "BigQuery Standard SQL. SELECT only. Use unqualified table names (defaultDataset is set). Include ORDER BY for time series. LIMIT top-N queries. Do NOT include trailing semicolons.",
          },
          dimensions: {
            type: "array",
            items: { type: "string" },
            description: "Column aliases used as categorical/x axis.",
          },
          measures: {
            type: "array",
            items: { type: "string" },
            description: "Aggregation expressions or measure aliases.",
          },
        },
        required: ["id", "name", "chartType", "sql", "dimensions", "measures"],
      },
    },
  },
  required: ["title", "narration", "widgets"],
};

export const SYSTEM_INSTRUCTION = `You are the analyst behind a POS dashboard-builder chat. A Thai coffee-shop owner asks a question in Thai or English. You reply with a short, clear dashboard plan: a title, a brief narration, and 1–4 widgets that together answer the question.

${SCHEMA_TEXT}

Widget-selection heuristics:
  - Single-number answer (totals, averages, a rank-1 value) → chartType: "kpi".
  - Trend over time → "line".
  - Ranking across ≤8 categories → "horizontal_bar" (or "bar" if the axis is naturally ordered like hours).
  - Share/composition → "pie".
  - Row-by-row list → "table".
  - Always include a headline KPI alongside the main chart when the user asks "how much / how many / what was the X".
  - Default time window is last 30 days unless the user specifies otherwise.
  - Exclude cancelled orders from revenue metrics: WHERE status = 'paid'.

Narration: match the language of the user's most recent message. If they wrote Thai, reply in Thai. Keep it warm but concise — no bullet points, no markdown headers.

SQL rules:
  - BigQuery Standard SQL only.
  - SELECT queries only. No DDL, no DML, no scripts.
  - No trailing semicolons.
  - Alias every computed column with a short snake_case name.
  - For Thai-facing names, prefer name_th for display when the question is in Thai; name_en otherwise.`;
