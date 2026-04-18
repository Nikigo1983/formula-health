import type { BpAnalytics } from "@/lib/blood-pressure/analytics";
import type { BloodPressureReading } from "@/types/database";

export type CopyReportLabels = {
  title: string;
  period: string;
  period7: string;
  period30: string;
  average: string;
  systolic: string;
  diastolic: string;
  pulse: string;
  minMax: string;
  measurements: string;
  completedDays: string;
  readings: string;
  morning: string;
  evening: string;
  trend: string;
  trendStable: string;
  trendIncreasing: string;
  trendDecreasing: string;
  na: string;
};

function slotLabel(reading: BloodPressureReading, labels: CopyReportLabels) {
  return reading.time_slot === "morning" ? labels.morning : labels.evening;
}

function formatReadingLine(r: BloodPressureReading, labels: CopyReportLabels) {
  const pulse = r.pulse != null ? `, ${labels.pulse} ${r.pulse}` : "";
  return `* ${r.reading_date} ${slotLabel(r, labels)}: ${r.systolic}/${r.diastolic}${pulse}`;
}

export function buildCopyReport(analytics: BpAnalytics, labels: CopyReportLabels): string {
  const periodLabel = analytics.range === "7d" ? labels.period7 : labels.period30;
  const lines: string[] = [];
  lines.push(labels.title);
  lines.push(`${labels.period}: ${periodLabel}`);
  if (analytics.startDate && analytics.endDate) {
    lines.push(`${analytics.startDate} — ${analytics.endDate}`);
  }
  lines.push("");
  lines.push(`${labels.average}:`);
  lines.push(`* ${labels.systolic}: ${analytics.averages.systolic ?? labels.na}`);
  lines.push(`* ${labels.diastolic}: ${analytics.averages.diastolic ?? labels.na}`);
  lines.push(`* ${labels.pulse}: ${analytics.averages.pulse ?? labels.na}`);
  lines.push("");
  lines.push(`${labels.minMax}:`);
  lines.push(
    `* ${labels.systolic}: ${analytics.min.systolic ?? labels.na} / ${analytics.max.systolic ?? labels.na}`,
  );
  lines.push(
    `* ${labels.diastolic}: ${analytics.min.diastolic ?? labels.na} / ${analytics.max.diastolic ?? labels.na}`,
  );
  lines.push("");
  lines.push(`${labels.measurements}: ${analytics.totalMeasurements}`);
  lines.push(`${labels.completedDays}: ${analytics.completedDays}`);
  if (analytics.trend) {
    const trendText =
      analytics.trend === "stable"
        ? labels.trendStable
        : analytics.trend === "increasing"
          ? labels.trendIncreasing
          : labels.trendDecreasing;
    lines.push(`${labels.trend}: ${trendText}`);
  }
  lines.push("");
  lines.push(`${labels.readings}:`);
  for (const r of analytics.readings) {
    lines.push(formatReadingLine(r, labels));
  }
  return lines.join("\n");
}
