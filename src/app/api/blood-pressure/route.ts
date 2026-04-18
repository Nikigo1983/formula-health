import { NextResponse } from "next/server";
import { createClient } from "@/supabase/server";
import { bloodPressureUpsertSchema } from "@/lib/blood-pressure/validate";
import { twelveMonthsAgoISO, utcTodayISO } from "@/lib/blood-pressure/dates";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bloodPressureUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const { reading_date, time_slot, systolic, diastolic, pulse } = parsed.data;
  const minDate = twelveMonthsAgoISO(utcTodayISO());
  if (reading_date < minDate) {
    return NextResponse.json({ error: "Reading date is outside the 12-month window" }, { status: 400 });
  }

  const row = {
    user_id: user.id,
    reading_date,
    time_slot,
    systolic,
    diastolic,
    pulse: pulse ?? null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("blood_pressure_readings")
    .upsert(row, { onConflict: "user_id,reading_date,time_slot" })
    .select("id, user_id, reading_date, time_slot, systolic, diastolic, pulse, created_at, updated_at")
    .single();

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[bp upsert]", error);
    }
    return NextResponse.json({ error: "Failed to save reading" }, { status: 500 });
  }

  return NextResponse.json({ reading: data });
}
