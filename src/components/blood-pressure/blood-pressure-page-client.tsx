"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { buildCopyReport } from "@/lib/blood-pressure/copy-report";
import type { BpAnalytics } from "@/lib/blood-pressure/analytics";
import type { BloodPressureReading } from "@/types/database";
import type { Locale } from "@/types/auth";
import type { Messages } from "@/messages";
import { cn } from "@/lib/utils";

type BpLabels = Messages["dashboard"]["bloodPressure"];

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

function dayStatus(readings: BloodPressureReading[] | undefined): "none" | "m" | "e" | "both" {
  if (!readings?.length) return "none";
  const slots = new Set(readings.map((r) => r.time_slot));
  if (slots.has("morning") && slots.has("evening")) return "both";
  if (slots.has("morning")) return "m";
  if (slots.has("evening")) return "e";
  return "none";
}

type SlotForm = {
  systolic: string;
  diastolic: string;
  pulse: string;
  id?: string;
};

const emptySlot: SlotForm = { systolic: "", diastolic: "", pulse: "" };

function slotFormsFromRows(rows: BloodPressureReading[]) {
  const m = rows.find((r) => r.time_slot === "morning");
  const e = rows.find((r) => r.time_slot === "evening");
  return {
    morning: m
      ? { id: m.id, systolic: String(m.systolic), diastolic: String(m.diastolic), pulse: m.pulse != null ? String(m.pulse) : "" }
      : { ...emptySlot },
    evening: e
      ? { id: e.id, systolic: String(e.systolic), diastolic: String(e.diastolic), pulse: e.pulse != null ? String(e.pulse) : "" }
      : { ...emptySlot },
  };
}

export function BloodPressurePageClient({ locale, labels }: { locale: Locale; labels: BpLabels }) {
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });
  const [byDate, setByDate] = useState<Record<string, BloodPressureReading[]>>({});
  const [loadError, setLoadError] = useState<string | null>(null);
  const [analyticsRange, setAnalyticsRange] = useState<"7d" | "30d">("7d");
  const [analytics, setAnalytics] = useState<BpAnalytics | null>(null);
  const [modalDate, setModalDate] = useState<string | null>(null);
  const [morning, setMorning] = useState<SlotForm>(emptySlot);
  const [evening, setEvening] = useState<SlotForm>(emptySlot);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const parsedMonth = useMemo(() => {
    const [y, m] = month.split("-").map(Number);
    return { year: y, month: m };
  }, [month]);

  const cells = useMemo(() => buildCalendarCells(parsedMonth.year, parsedMonth.month), [parsedMonth]);

  const loadCalendar = useCallback(async () => {
    setLoadError(null);
    const res = await fetch(`/api/blood-pressure/calendar?month=${encodeURIComponent(month)}`, { credentials: "include" });
    if (!res.ok) {
      setLoadError(labels.loadError);
      return;
    }
    const data = (await res.json()) as { byDate: Record<string, BloodPressureReading[]> };
    setByDate(data.byDate || {});
  }, [month, labels.loadError]);

  const loadAnalytics = useCallback(async () => {
    const res = await fetch(`/api/blood-pressure/analytics?range=${analyticsRange === "30d" ? "30d" : "7d"}`, {
      credentials: "include",
    });
    if (!res.ok) {
      setAnalytics(null);
      return;
    }
    const data = (await res.json()) as BpAnalytics;
    setAnalytics(data);
  }, [analyticsRange]);

  useEffect(() => {
    void loadCalendar();
  }, [loadCalendar]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  useEffect(() => {
    if (!modalDate) {
      setMorning(emptySlot);
      setEvening(emptySlot);
      return;
    }
    const rows = byDate[modalDate] || [];
    const next = slotFormsFromRows(rows);
    setMorning(next.morning);
    setEvening(next.evening);
  }, [modalDate, byDate]);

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

  const saveSlot = async (slot: "morning" | "evening", form: SlotForm) => {
    if (!modalDate) return;
    const sys = Number(form.systolic);
    const dia = Number(form.diastolic);
    const pulseVal = form.pulse.trim() === "" ? null : Number(form.pulse);
    if (!Number.isFinite(sys) || !Number.isFinite(dia)) {
      showToast(labels.saveError);
      return;
    }
    const body: Record<string, unknown> = {
      reading_date: modalDate,
      time_slot: slot,
      systolic: sys,
      diastolic: dia,
    };
    if (pulseVal != null && Number.isFinite(pulseVal)) {
      body.pulse = pulseVal;
    } else {
      body.pulse = null;
    }
    setSaving(true);
    try {
      if (form.id) {
        const res = await fetch(`/api/blood-pressure/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("put");
      } else {
        const res = await fetch("/api/blood-pressure", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("post");
      }
      await loadCalendar();
      await loadAnalytics();
      showToast(labels.saveSuccess);
    } catch {
      showToast(labels.saveError);
    } finally {
      setSaving(false);
    }
  };

  const deleteSlot = async (form: SlotForm) => {
    if (!form.id) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/blood-pressure/${form.id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("del");
      await loadCalendar();
      await loadAnalytics();
      showToast(labels.deleteSuccess);
    } catch {
      showToast(labels.saveError);
    } finally {
      setSaving(false);
    }
  };

  const copyAnalysis = async () => {
    if (!analytics || analytics.totalMeasurements === 0) {
      showToast(labels.copyError);
      return;
    }
    const text = buildCopyReport(analytics, labels.copyReport);
    try {
      await navigator.clipboard.writeText(text);
      showToast(labels.copiedToast);
    } catch {
      showToast(labels.copyError);
    }
  };

  const monthTitle = useMemo(() => {
    const d = new Date(parsedMonth.year, parsedMonth.month - 1, 1);
    return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", { month: "long", year: "numeric" }).format(d);
  }, [parsedMonth, locale]);

  const statusClass = (st: ReturnType<typeof dayStatus>) => {
    if (st === "both") return "border-accent/80 bg-accent/25 text-white";
    if (st === "m" || st === "e") return "border-emerald-800/60 bg-emerald-950/40 text-emerald-100";
    return "border-border/60 bg-slate-900/40 text-muted";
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
          {labels.addReading}
        </Button>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAnalyticsRange("7d")}
            className={cn(
              "h-10 rounded-lg border px-4 text-sm font-semibold transition-colors",
              analyticsRange === "7d" ? "border-accent bg-accent text-white" : "border-border bg-slate-800/80 text-muted hover:text-white",
            )}
          >
            {labels.week}
          </button>
          <button
            type="button"
            onClick={() => setAnalyticsRange("30d")}
            className={cn(
              "h-10 rounded-lg border px-4 text-sm font-semibold transition-colors",
              analyticsRange === "30d" ? "border-accent bg-accent text-white" : "border-border bg-slate-800/80 text-muted hover:text-white",
            )}
          >
            {labels.month}
          </button>
          <Button
            type="button"
            className="w-auto border border-border bg-slate-800/90 px-4 hover:bg-slate-800"
            onClick={() => void copyAnalysis()}
            disabled={!analytics?.totalMeasurements}
          >
            {labels.copyAnalysis}
          </Button>
        </div>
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
                return <div key={`e-${idx}`} className="aspect-square rounded-lg bg-transparent" />;
              }
              const dateStr = padDay(parsedMonth.year, parsedMonth.month, day);
              const st = dayStatus(byDate[dateStr]);
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setModalDate(dateStr)}
                  className={cn("aspect-square rounded-lg border text-sm font-semibold transition-colors", statusClass(st))}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted">
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-full bg-slate-600" /> {labels.statusNone}
            </span>
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-600" /> {labels.statusMorning} / {labels.statusEvening}
            </span>
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-full bg-accent" /> {labels.statusBoth}
            </span>
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-lg font-semibold text-white">{labels.analyticsTitle}</h2>
          {!analytics || analytics.totalMeasurements === 0 ? (
            <p className="text-sm text-muted">{labels.noDataAnalytics}</p>
          ) : (
            <div className="space-y-3 text-sm text-slate-200">
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.avgSystolic}</p>
                  <p className="text-lg font-semibold text-white">{analytics.averages.systolic ?? labels.trendNA}</p>
                </div>
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.avgDiastolic}</p>
                  <p className="text-lg font-semibold text-white">{analytics.averages.diastolic ?? labels.trendNA}</p>
                </div>
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.avgPulse}</p>
                  <p className="text-lg font-semibold text-white">{analytics.averages.pulse ?? labels.trendNA}</p>
                </div>
                <div className="rounded-lg border border-border/60 bg-slate-800/40 px-3 py-2">
                  <p className="text-xs text-muted">{labels.trendLabel}</p>
                  <p className="text-lg font-semibold text-white">
                    {analytics.trend === "increasing"
                      ? labels.trendIncreasing
                      : analytics.trend === "decreasing"
                        ? labels.trendDecreasing
                        : analytics.trend === "stable"
                          ? labels.trendStable
                          : labels.trendNA}
                  </p>
                </div>
              </div>
              <p>
                {labels.minLabel} {labels.systolic}: {analytics.min.systolic ?? labels.trendNA} · {labels.maxLabel}:{" "}
                {analytics.max.systolic ?? labels.trendNA}
              </p>
              <p>
                {labels.minLabel} {labels.diastolic}: {analytics.min.diastolic ?? labels.trendNA} · {labels.maxLabel}:{" "}
                {analytics.max.diastolic ?? labels.trendNA}
              </p>
              <p>
                {labels.readingsCount}: {analytics.totalMeasurements} · {labels.daysWithData}: {analytics.completedDays}
              </p>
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

            <div className="space-y-6">
              {(["morning", "evening"] as const).map((slot) => {
                const form = slot === "morning" ? morning : evening;
                const setForm = slot === "morning" ? setMorning : setEvening;
                const title = slot === "morning" ? labels.slotMorning : labels.slotEvening;
                return (
                  <div key={slot} className="space-y-3 rounded-lg border border-border/70 bg-slate-900/50 p-3">
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <label className="text-xs text-muted">
                        {labels.systolic}
                        <input
                          className="mt-1 h-10 w-full rounded-md border border-border bg-slate-800 px-2 text-sm text-white"
                          inputMode="numeric"
                          value={form.systolic}
                          onChange={(e) => setForm({ ...form, systolic: e.target.value })}
                        />
                      </label>
                      <label className="text-xs text-muted">
                        {labels.diastolic}
                        <input
                          className="mt-1 h-10 w-full rounded-md border border-border bg-slate-800 px-2 text-sm text-white"
                          inputMode="numeric"
                          value={form.diastolic}
                          onChange={(e) => setForm({ ...form, diastolic: e.target.value })}
                        />
                      </label>
                      <label className="text-xs text-muted">
                        {labels.pulseOptional}
                        <input
                          className="mt-1 h-10 w-full rounded-md border border-border bg-slate-800 px-2 text-sm text-white"
                          inputMode="numeric"
                          value={form.pulse}
                          onChange={(e) => setForm({ ...form, pulse: e.target.value })}
                        />
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" className="w-auto px-3" disabled={saving} onClick={() => void saveSlot(slot, form)}>
                        {labels.save}
                      </Button>
                      {form.id ? (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void deleteSlot(form)}
                          className="h-10 rounded-lg border border-rose-900/60 px-3 text-sm font-semibold text-rose-200 hover:bg-rose-950/40"
                        >
                          {labels.deleteEntry}
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex justify-end">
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
