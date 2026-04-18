"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CycleAnalyticsCore } from "@/lib/cycle/analytics";
import type { CycleEntry } from "@/types/database";
import type { Locale } from "@/types/auth";
import type { Messages } from "@/messages";
import { cn } from "@/lib/utils";
import { utcTodayISO } from "@/lib/cycle/dates";

type CycleLabels = Messages["dashboard"]["cycleTracker"];

type AnalyticsResponse = CycleAnalyticsCore & { summary_text: string };

function padDay(y: number, m: number, d: number) {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function shiftMonth(ym: string, delta: number) {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function buildCalendarCells(year: number, month: number): (number | null)[] {
  const first = new Date(year, month - 1, 1);
  const dow = first.getDay();
  const mondayBased = (dow + 6) % 7;
  const dim = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < mondayBased; i++) cells.push(null);
  for (let d = 1; d <= dim; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function entryByDate(entries: CycleEntry[]) {
  const map = new Map<string, CycleEntry>();
  for (const e of entries) {
    map.set(e.start_date, e);
  }
  return map;
}

type DayKind = "empty" | "plain" | "period" | "ovulation" | "predicted";

function classifyDay(
  dateStr: string,
  byDate: Map<string, CycleEntry>,
  analytics: AnalyticsResponse | null,
  todayISO: string,
): { kind: DayKind; isToday: boolean } {
  const isToday = dateStr === todayISO;
  if (byDate.has(dateStr)) return { kind: "period", isToday };
  if (analytics?.predicted_ovulation === dateStr) return { kind: "ovulation", isToday };
  if (analytics?.predicted_next_period === dateStr) return { kind: "predicted", isToday };
  return { kind: "plain", isToday };
}

export function CyclePageClient({ locale, labels }: { locale: Locale; labels: CycleLabels }) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [entries, setEntries] = useState<CycleEntry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [modalDate, setModalDate] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const todayISO = utcTodayISO();

  const parsedMonth = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    return { year: y, month: m };
  }, [month]);

  const cells = useMemo(() => buildCalendarCells(parsedMonth.year, parsedMonth.month), [parsedMonth]);

  const byDate = useMemo(() => entryByDate(entries), [entries]);

  const loadAll = useCallback(async () => {
    setLoadError(null);
    try {
      const [eRes, aRes] = await Promise.all([
        fetch("/api/cycle", { credentials: "include" }),
        fetch("/api/cycle/analytics", { credentials: "include" }),
      ]);
      if (!eRes.ok) {
        setLoadError(labels.loadError);
        return;
      }
      const eJson = (await eRes.json()) as { entries: CycleEntry[] };
      setEntries(eJson.entries || []);
      if (aRes.ok) {
        const aJson = (await aRes.json()) as AnalyticsResponse;
        setAnalytics(aJson);
      } else {
        setAnalytics(null);
      }
    } catch {
      setLoadError(labels.loadError);
    }
  }, [labels.loadError]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  const openToday = () => {
    const d = new Date();
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    setMonth(ym);
    setModalDate(padDay(d.getFullYear(), d.getMonth() + 1, d.getDate()));
  };

  const modalEntry = modalDate ? byDate.get(modalDate) : undefined;

  const addCycle = async (dateStr: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/cycle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ start_date: dateStr }),
      });
      if (!res.ok) throw new Error("post");
      await loadAll();
      showToast(labels.addSuccess);
      setModalDate(null);
    } catch {
      showToast(labels.saveError);
    } finally {
      setSaving(false);
    }
  };

  const deleteCycle = async (id: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/cycle/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("del");
      await loadAll();
      showToast(labels.deleteSuccess);
      setModalDate(null);
    } catch {
      showToast(labels.saveError);
    } finally {
      setSaving(false);
    }
  };

  const monthTitle = useMemo(() => {
    const d = new Date(parsedMonth.year, parsedMonth.month - 1, 1);
    return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", { month: "long", year: "numeric" }).format(d);
  }, [parsedMonth, locale]);

  const cellClass = (kind: DayKind, isToday: boolean) => {
    const base =
      "aspect-square rounded-lg border text-sm font-semibold transition-colors flex flex-col items-center justify-center gap-0.5";
    const ring = isToday ? "ring-2 ring-accent ring-offset-0 ring-offset-transparent" : "";
    if (kind === "period") return cn(base, ring, "border-rose-800/80 bg-rose-950/50 text-rose-50");
    if (kind === "ovulation") return cn(base, ring, "border-violet-700/80 bg-violet-950/45 text-violet-100");
    if (kind === "predicted") return cn(base, ring, "border-slate-500/80 bg-slate-800/60 text-slate-100");
    if (kind === "empty") return "aspect-square rounded-lg bg-transparent";
    return cn(base, ring, "border-border/60 bg-slate-900/40 text-muted hover:border-accent/50 hover:text-white");
  };

  return (
    <div className="space-y-8">
      {toast ? (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-border bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {toast}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" onClick={openToday} className="w-auto px-4">
          {labels.addCycle}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-white">{labels.calendarTitle}</h2>
            <div className="flex gap-2">
              <button
                type="button"
                className="rounded-lg border border-border bg-slate-800/80 px-2 py-1 text-xs font-semibold text-white hover:border-accent"
                onClick={() => setMonth((m) => shiftMonth(m, -1))}
              >
                {labels.prevMonth}
              </button>
              <button
                type="button"
                className="rounded-lg border border-border bg-slate-800/80 px-2 py-1 text-xs font-semibold text-white hover:border-accent"
                onClick={() => setMonth((m) => shiftMonth(m, 1))}
              >
                {labels.nextMonth}
              </button>
            </div>
          </div>
          <p className="text-sm font-medium text-muted">{monthTitle}</p>
          {loadError ? <p className="text-sm text-rose-300">{loadError}</p> : null}
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">
            {labels.weekdaysShort.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              if (day == null) {
                return <div key={`e-${idx}`} className={cellClass("empty", false)} />;
              }
              const dateStr = padDay(parsedMonth.year, parsedMonth.month, day);
              const { kind, isToday } = classifyDay(dateStr, byDate, analytics, todayISO);
              return (
                <button key={dateStr} type="button" onClick={() => setModalDate(dateStr)} className={cellClass(kind, isToday)}>
                  <span>{day}</span>
                  {isToday ? <span className="text-[9px] font-bold uppercase text-accent">{labels.todayBadge}</span> : null}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted">
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-full bg-rose-600" /> {labels.legendPeriod}
            </span>
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-full bg-violet-500" /> {labels.legendOvulation}
            </span>
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-full bg-slate-400" /> {labels.legendPredictedPeriod}
            </span>
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-lg font-semibold text-white">{labels.analyticsTitle}</h2>
          {!analytics || analytics.cycle_starts_recorded === 0 ? (
            <p className="text-sm text-muted">{labels.summary.noData}</p>
          ) : (
            <div className="space-y-3 text-sm text-slate-200">
              <p className="leading-relaxed text-slate-100">{analytics.summary_text}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.avgCycleLength}</p>
                  <p className="text-lg font-semibold text-white">{analytics.average_cycle_length ?? "—"}</p>
                </div>
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.predictedOvulation}</p>
                  <p className="text-lg font-semibold text-white">{analytics.predicted_ovulation ?? "—"}</p>
                </div>
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.predictedNext}</p>
                  <p className="text-lg font-semibold text-white">{analytics.predicted_next_period ?? "—"}</p>
                </div>
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.delayDays}</p>
                  <p className="text-lg font-semibold text-white">{analytics.delay_days ?? "—"}</p>
                </div>
              </div>
              <p className="text-xs text-muted">{labels.disclaimerNote}</p>
            </div>
          )}
        </Card>
      </div>

      {modalDate ? (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 p-4 sm:items-center">
          <Card className="max-h-[90vh] w-full max-w-lg overflow-y-auto p-5">
            <div className="mb-4 flex items-start justify-between gap-2">
              <h3 className="text-lg font-semibold text-white">
                {labels.dayModalTitle} — {modalDate}
              </h3>
              <button type="button" onClick={() => setModalDate(null)} className="text-sm font-semibold text-muted hover:text-white">
                {labels.close}
              </button>
            </div>

            {modalEntry ? (
              <div className="space-y-4">
                <p className="text-sm text-muted">{labels.legendPeriod}</p>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void deleteCycle(modalEntry.id)}
                  className="h-10 w-full rounded-lg border border-rose-900/60 px-3 text-sm font-semibold text-rose-200 hover:bg-rose-950/40"
                >
                  {labels.removeCycle}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted">{labels.addForDay}</p>
                <Button type="button" className="w-full" disabled={saving} onClick={() => void addCycle(modalDate)}>
                  {labels.addCycle}
                </Button>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button type="button" onClick={() => setModalDate(null)} className="text-sm font-semibold text-muted hover:text-white">
                {labels.cancel}
              </button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
