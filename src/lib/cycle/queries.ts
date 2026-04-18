import { createClient } from "@/supabase/server";
import type { CycleEntry } from "@/types/database";
import { computeCycleAnalytics } from "@/lib/cycle/analytics";
import { formatCycleSummaryText } from "@/lib/cycle/summary";
import { twelveMonthsAgoISO, utcTodayISO } from "@/lib/cycle/dates";
import type { Messages } from "@/messages";

export async function fetchCycleEntries(userId: string): Promise<CycleEntry[]> {
  const supabase = await createClient();
  const minDate = twelveMonthsAgoISO(utcTodayISO());
  const { data, error } = await supabase
    .from("cycle_entries")
    .select("id, user_id, start_date, created_at, updated_at")
    .eq("user_id", userId)
    .gte("start_date", minDate)
    .order("start_date", { ascending: true });

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[cycle fetch]", error);
    }
    return [];
  }

  return (data ?? []) as CycleEntry[];
}

export async function getCycleWidgetData(userId: string, labels: Messages["dashboard"]["cycleTracker"]) {
  const entries = await fetchCycleEntries(userId);
  const today = utcTodayISO();
  const core = computeCycleAnalytics(entries, today);
  const summary_text = formatCycleSummaryText(core, labels);
  return { entries, core, summary_text };
}
