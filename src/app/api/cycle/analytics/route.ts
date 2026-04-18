import { NextResponse } from "next/server";
import { getMessages } from "@/lib/i18n/shared";
import { getLocaleFromCookies } from "@/lib/i18n/server";
import { requireFemaleProfileForCycleApi } from "@/lib/cycle/api-access";
import { computeCycleAnalytics } from "@/lib/cycle/analytics";
import { formatCycleSummaryText } from "@/lib/cycle/summary";
import { fetchCycleEntries } from "@/lib/cycle/queries";
import { utcTodayISO } from "@/lib/cycle/dates";

export async function GET() {
  const gate = await requireFemaleProfileForCycleApi();
  if (!gate.ok) return gate.response;

  const entries = await fetchCycleEntries(gate.userId);
  const today = utcTodayISO();
  const core = computeCycleAnalytics(entries, today);
  const locale = await getLocaleFromCookies();
  const dictionary = getMessages(locale);
  const summary_text = formatCycleSummaryText(core, dictionary.dashboard.cycleTracker);

  return NextResponse.json({
    ...core,
    summary_text,
  });
}
