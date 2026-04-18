import { NextResponse } from "next/server";
import { createClient } from "@/supabase/server";
import { bloodPressureUpsertSchema } from "@/lib/blood-pressure/validate";

type RouteParams = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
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

  const { data, error } = await supabase
    .from("blood_pressure_readings")
    .update({
      reading_date,
      time_slot,
      systolic,
      diastolic,
      pulse: pulse ?? null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id, user_id, reading_date, time_slot, systolic, diastolic, pulse, created_at, updated_at")
    .single();

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[bp update]", error);
    }
    return NextResponse.json({ error: "Failed to update reading" }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ reading: data });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { error } = await supabase.from("blood_pressure_readings").delete().eq("id", id).eq("user_id", user.id);

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[bp delete]", error);
    }
    return NextResponse.json({ error: "Failed to delete reading" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
