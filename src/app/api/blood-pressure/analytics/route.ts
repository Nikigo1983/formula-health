import { NextResponse } from "next/server";
import { createClient } from "@/supabase/server";
import { computeAnalytics } from "@/lib/blood-pressure/analytics";
import { utcRangeLastDaysInclusive } from "@/lib/blood-pressure/dates";
import { fetchReadingsInRange } from "@/lib/blood-pressure/queries";

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const rangeParam = url.searchParams.get("range")?.trim() || "7d";
  const range = rangeParam === "30d" ? "30d" : "7d";
  const days = range === "30d" ? 30 : 7;
  const window = utcRangeLastDaysInclusive(days);
  const readings = await fetchReadingsInRange(user.id, window.startDate, window.endDate);
  const analytics = computeAnalytics(readings, range, window);

  return NextResponse.json(analytics);
}
