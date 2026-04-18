import { createClient } from "@/supabase/server";
import type { BloodPressureReading } from "@/types/database";
import { computeAnalytics } from "@/lib/blood-pressure/analytics";
import { twelveMonthsAgoISO, utcRangeLastDaysInclusive, utcTodayISO } from "@/lib/blood-pressure/dates";

function compareLatest(a: BloodPressureReading, b: BloodPressureReading) {
  if (a.reading_date !== b.reading_date) {
    return a.reading_date < b.reading_date ? 1 : -1;
  }
  if (a.time_slot === b.time_slot) return 0;
  return a.time_slot === "evening" ? -1 : 1;
}

export async function fetchReadingsInRange(userId: string, start: string, end: string) {
  const supabase = await createClient();
  const minDate = twelveMonthsAgoISO(utcTodayISO());
  const clipStart = start < minDate ? minDate : start;
  const { data, error } = await supabase
    .from("blood_pressure_readings")
    .select("id, user_id, reading_date, time_slot, systolic, diastolic, pulse, created_at, updated_at")
    .eq("user_id", userId)
    .gte("reading_date", clipStart)
    .lte("reading_date", end)
    .order("reading_date", { ascending: true });

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[bp fetch range]", error);
    }
    return [];
  }

  const rows = (data ?? []) as BloodPressureReading[];
  rows.sort((a, b) => {
    if (a.reading_date !== b.reading_date) return a.reading_date < b.reading_date ? -1 : 1;
    return a.time_slot === "morning" ? -1 : 1;
  });
  return rows;
}

export async function fetchLatestReading(userId: string): Promise<BloodPressureReading | null> {
  const supabase = await createClient();
  const minDate = twelveMonthsAgoISO(utcTodayISO());
  const { data, error } = await supabase
    .from("blood_pressure_readings")
    .select("id, user_id, reading_date, time_slot, systolic, diastolic, pulse, created_at, updated_at")
    .eq("user_id", userId)
    .gte("reading_date", minDate)
    .order("reading_date", { ascending: false })
    .limit(32);

  if (error || !data?.length) {
    return null;
  }
  const rows = (data ?? []) as BloodPressureReading[];
  rows.sort(compareLatest);
  return rows[0] ?? null;
}

export async function getBloodPressureWidgetData(userId: string) {
  const week = utcRangeLastDaysInclusive(7);
  const month = utcRangeLastDaysInclusive(30);
  const [latest, weekReadings, monthReadings] = await Promise.all([
    fetchLatestReading(userId),
    fetchReadingsInRange(userId, week.startDate, week.endDate),
    fetchReadingsInRange(userId, month.startDate, month.endDate),
  ]);
  return {
    latest,
    weekStats: computeAnalytics(weekReadings, "7d", week),
    monthStats: computeAnalytics(monthReadings, "30d", month),
  };
}
