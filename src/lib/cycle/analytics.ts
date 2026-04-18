import type { CycleEntry } from "@/types/database";
import { addDaysISO, daysBetweenISO } from "@/lib/cycle/dates";

export type CyclePeriodStatus = "none" | "upcoming" | "today" | "late";

export type CycleSummaryKey = "no_data" | "need_more_data" | "regular" | "irregular" | "late";

export type CycleAnalyticsCore = {
  average_cycle_length: number | null;
  last_period_date: string | null;
  predicted_next_period: string | null;
  predicted_ovulation: string | null;
  delay_days: number | null;
  period_status: CyclePeriodStatus;
  is_regular: boolean | null;
  cycle_starts_recorded: number;
  summary_key: CycleSummaryKey;
};

function sortByStartAsc(entries: CycleEntry[]): CycleEntry[] {
  return [...entries].sort((a, b) => (a.start_date < b.start_date ? -1 : a.start_date > b.start_date ? 1 : 0));
}

export function computeCycleAnalytics(entries: CycleEntry[], todayISO: string): CycleAnalyticsCore {
  const sorted = sortByStartAsc(entries);
  const n = sorted.length;

  if (n === 0) {
    return {
      average_cycle_length: null,
      last_period_date: null,
      predicted_next_period: null,
      predicted_ovulation: null,
      delay_days: null,
      period_status: "none",
      is_regular: null,
      cycle_starts_recorded: 0,
      summary_key: "no_data",
    };
  }

  const last_period_date = sorted[n - 1]!.start_date;
  const gaps: number[] = [];
  for (let i = 1; i < n; i++) {
    gaps.push(daysBetweenISO(sorted[i - 1]!.start_date, sorted[i]!.start_date));
  }

  const average_cycle_length =
    gaps.length > 0 ? Math.round(gaps.reduce((acc, g) => acc + g, 0) / gaps.length) : null;

  const predicted_next_period =
    average_cycle_length != null && average_cycle_length > 0 ? addDaysISO(last_period_date, average_cycle_length) : null;

  const predicted_ovulation =
    predicted_next_period != null ? addDaysISO(predicted_next_period, -14) : null;

  let is_regular: boolean | null = null;
  if (gaps.length >= 2) {
    const minG = Math.min(...gaps);
    const maxG = Math.max(...gaps);
    is_regular = maxG - minG <= 3;
  } else if (gaps.length === 1) {
    is_regular = true;
  }

  let delay_days: number | null = null;
  let period_status: CyclePeriodStatus = "none";

  if (predicted_next_period) {
    if (todayISO > predicted_next_period) {
      delay_days = daysBetweenISO(predicted_next_period, todayISO);
      period_status = "late";
    } else if (todayISO === predicted_next_period) {
      period_status = "today";
    } else {
      period_status = "upcoming";
    }
  }

  let summary_key: CycleSummaryKey;
  if (n === 1) {
    summary_key = "need_more_data";
  } else if (period_status === "late" && delay_days != null && delay_days > 0) {
    summary_key = "late";
  } else if (is_regular === false) {
    summary_key = "irregular";
  } else {
    summary_key = "regular";
  }

  return {
    average_cycle_length,
    last_period_date,
    predicted_next_period,
    predicted_ovulation,
    delay_days,
    period_status,
    is_regular,
    cycle_starts_recorded: n,
    summary_key,
  };
}
