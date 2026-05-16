import type { Handler } from "@netlify/functions";
import { createClient } from "@supabase/supabase-js";

const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let date: string;
  try {
    const body = JSON.parse(event.body ?? "{}") as { date?: string };
    date = body.date ?? "";
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON" }) };
  }

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: "Invalid date format. Use YYYY-MM-DD." }),
    };
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceKey) {
    console.error("Missing Supabase env vars");
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Server configuration error" }),
    };
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("bookings")
    .select("preferred_time")
    .eq("preferred_date", date)
    .neq("status", "cancelled");

  if (error) {
    console.error("Supabase error:", error.message);
    return {
      statusCode: 502,
      body: JSON.stringify({ error: "Database error" }),
    };
  }

  const taken = (data ?? []).map((r: { preferred_time: string }) => r.preferred_time);

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ taken }),
  };
};

export { handler };
