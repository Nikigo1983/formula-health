import { NextResponse } from "next/server";
import { createClient } from "@/supabase/server";
import { requireFemaleProfileForCycleApi } from "@/lib/cycle/api-access";
import { cycleCreateSchema } from "@/lib/cycle/validate";
import { fetchCycleEntries } from "@/lib/cycle/queries";

export async function GET() {
  const gate = await requireFemaleProfileForCycleApi();
  if (!gate.ok) return gate.response;

  const entries = await fetchCycleEntries(gate.userId);
  return NextResponse.json({ entries });
}

export async function POST(request: Request) {
  const gate = await requireFemaleProfileForCycleApi();
  if (!gate.ok) return gate.response;

  const supabase = await createClient();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = cycleCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const { start_date } = parsed.data;
  const row = {
    user_id: gate.userId,
    start_date,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("cycle_entries")
    .upsert(row, { onConflict: "user_id,start_date" })
    .select("id, user_id, start_date, created_at, updated_at")
    .single();

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[cycle upsert]", error);
    }
    return NextResponse.json({ error: "Failed to save cycle" }, { status: 500 });
  }

  return NextResponse.json({ entry: data });
}
