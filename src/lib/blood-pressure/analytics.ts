import type { BloodPressureReading } from "@/types/database";

export type BpAnalytics = {
  range: "7d" | "30d";
  startDate: string;
  endDate: string;
  averages: { systolic: number | null; diastolic: number | null; pulse: number | null };
  min: { systolic: number | null; diastolic: number | null };
  max: { systolic: number | null; diastolic: number | null };
  totalMeasurements: number;
  completedDays: number;
  trend: "stable" | "increasing" | "decreasing" | null;
  readings: BloodPressureReading[];
};

function avg(nums: number[]): number | null {
  if (!nums.length) return null;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

function sortReadings(a: BloodPressureReading, b: BloodPressureReading) {
  if (a.reading_date !== b.reading_date) return a.reading_date < b.reading_date ? -1 : 1;
  if (a.time_slot === b.time_slot) return 0;
  return a.time_slot === "morning" ? -1 : 1;
}

export function computeAnalytics(
  readings: BloodPressureReading[],
  range: "7d" | "30d",
  window: { startDate: string; endDate: string },
): BpAnalytics {
  const sorted = [...readings].sort(sortReadings);
  const systolics = sorted.map((r) => r.systolic);
  const diastolics = sorted.map((r) => r.diastolic);
  const pulses = sorted.map((r) => r.pulse).filter((p): p is number => p != null);

  const dayKeys = new Set(sorted.map((r) => r.reading_date));
  const completedDays = dayKeys.size;

  const trend = computeTrend(sorted);

  return {
    range,
    startDate: window.startDate,
    endDate: window.endDate,
    averages: {
      systolic: avg(systolics),
      diastolic: avg(diastolics),
      pulse: avg(pulses),
    },
    min: {
      systolic: systolics.length ? Math.min(...systolics) : null,
      diastolic: diastolics.length ? Math.min(...diastolics) : null,
    },
    max: {
      systolic: systolics.length ? Math.max(...systolics) : null,
      diastolic: diastolics.length ? Math.max(...diastolics) : null,
    },
    totalMeasurements: sorted.length,
    completedDays,
    trend,
    readings: sorted,
  };
}

function computeTrend(readings: BloodPressureReading[]): "stable" | "increasing" | "decreasing" | null {
  if (readings.length < 4) return null;
  const byDay = new Map<string, { sys: number[]; dia: number[] }>();
  for (const r of readings) {
    const cur = byDay.get(r.reading_date) || { sys: [], dia: [] };
    cur.sys.push(r.systolic);
    cur.dia.push(r.diastolic);
    byDay.set(r.reading_date, cur);
  }
  const days = [...byDay.keys()].sort();
  if (days.length < 3) return null;
  const dayMeans = days.map((d) => {
    const v = byDay.get(d)!;
    return (v.sys.reduce((a, b) => a + b, 0) / v.sys.length + v.dia.reduce((a, b) => a + b, 0) / v.dia.length) / 2;
  });
  const mid = Math.floor(dayMeans.length / 2) || 1;
  const first = dayMeans.slice(0, mid);
  const second = dayMeans.slice(mid);
  const m1 = first.reduce((a, b) => a + b, 0) / first.length;
  const m2 = second.reduce((a, b) => a + b, 0) / second.length;
  const delta = m2 - m1;
  if (delta > 2) return "increasing";
  if (delta < -2) return "decreasing";
  return "stable";
}
