export { twelveMonthsAgoISO, utcTodayISO } from "@/lib/blood-pressure/dates";

/** Add whole days to a calendar date (YYYY-MM-DD), UTC noon anchor. */
export function addDaysISO(isoDate: string, deltaDays: number): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

export function daysBetweenISO(from: string, to: string): number {
  const a = new Date(`${from}T12:00:00.000Z`).getTime();
  const b = new Date(`${to}T12:00:00.000Z`).getTime();
  return Math.round((b - a) / 86400000);
}
