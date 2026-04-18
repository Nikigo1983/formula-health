import { NextResponse } from "next/server";
import { createClient } from "@/supabase/server";
import { monthBoundsUTC, twelveMonthsAgoISO, utcCurrentYearMonth, utcTodayISO } from "@/lib/blood-pressure/dates";
import type { BloodPressureReading } from "@/types/database";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const month = url.searchParams.get("month")?.trim() || utcCurrentYearMonth();
  const bounds = monthBoundsUTC(month);
  if (!bounds) {
    return NextResponse.json({ error: "Invalid month parameter (use YYYY-MM)" }, { status: 400 });
  }

  const minDate = twelveMonthsAgoISO(utcTodayISO());
  const start = bounds.start < minDate ? minDate : bounds.start;

  const { data, error } = await supabase
    .from("blood_pressure_readings")
    .select("id, user_id, reading_date, time_slot, systolic, diastolic, pulse, created_at, updated_at")
    .eq("user_id", user.id)
    .gte("reading_date", start)
    .lte("reading_date", bounds.end)
    .order("reading_date", { ascending: true });

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[bp calendar]", error);
    }
    return NextResponse.json({ error: "Failed to load calendar" }, { status: 500 });
  }

  const readings = (data ?? []) as BloodPressureReading[];
  readings.sort((a, b) => {
    if (a.reading_date !== b.reading_date) return a.reading_date < b.reading_date ? -1 : 1;
    return a.time_slot === "morning" ? -1 : 1;
  });

  const byDate = readings.reduce<Record<string, BloodPressureReading[]>>((acc, row) => {
    acc[row.reading_date] = [...(acc[row.reading_date] || []), row];
    return acc;
  }, {});

  return NextResponse.json({ month, readings, byDate });
}
