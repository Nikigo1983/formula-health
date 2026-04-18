/** Calendar date YYYY-MM-DD in UTC (API consistency). */
export function utcTodayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function utcRangeLastDaysInclusive(days: number): { startDate: string; endDate: string } {
  const end = new Date();
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

export function parseYearMonth(yearMonth: string): { year: number; month: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(yearMonth.trim());
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

export function monthBoundsUTC(yearMonth: string): { start: string; end: string } | null {
  const parsed = parseYearMonth(yearMonth);
  if (!parsed) return null;
  const { year, month } = parsed;
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const end = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { start, end };
}

export function twelveMonthsAgoISO(from: string): string {
  const d = new Date(`${from}T12:00:00.000Z`);
  d.setUTCMonth(d.getUTCMonth() - 12);
  return d.toISOString().slice(0, 10);
}

export function utcCurrentYearMonth(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}
