import Link from "next/link";
import { Card } from "@/components/ui/card";
import { getBloodPressureWidgetData } from "@/lib/blood-pressure/queries";
import type { Messages } from "@/messages";

type BpLabels = Messages["dashboard"]["bloodPressure"];

export async function BloodPressureWidget({ userId, labels }: { userId: string; labels: BpLabels }) {
  const { latest, weekStats, monthStats } = await getBloodPressureWidgetData(userId);
  const hasAny = Boolean(latest) || weekStats.totalMeasurements > 0;

  const fmt = (sys: number | null, dia: number | null) =>
    sys != null && dia != null ? `${sys}/${dia}` : labels.copyReport.na;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">{labels.widgetTitle}</h2>
        <Link href="/dashboard/blood-pressure" className="text-sm font-semibold text-white underline underline-offset-4">
          {labels.viewDetails}
        </Link>
      </div>

      {!hasAny ? (
        <p className="text-sm text-muted">{labels.widgetEmpty}</p>
      ) : (
        <div className="grid gap-3 text-sm text-slate-200 sm:grid-cols-3">
          <div className="rounded-lg border border-border/70 bg-slate-800/40 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{labels.latestLabel}</p>
            <p className="mt-1 text-base font-semibold text-white">
              {latest ? `${latest.systolic}/${latest.diastolic}${latest.pulse != null ? ` · ${latest.pulse}` : ""}` : labels.copyReport.na}
            </p>
            {latest ? <p className="text-xs text-muted">{latest.reading_date}</p> : null}
          </div>
          <div className="rounded-lg border border-border/70 bg-slate-800/40 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{labels.weekAvg}</p>
            <p className="mt-1 text-base font-semibold text-white">{fmt(weekStats.averages.systolic, weekStats.averages.diastolic)}</p>
          </div>
          <div className="rounded-lg border border-border/70 bg-slate-800/40 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{labels.monthAvg}</p>
            <p className="mt-1 text-base font-semibold text-white">{fmt(monthStats.averages.systolic, monthStats.averages.diastolic)}</p>
          </div>
        </div>
      )}

      <Link
        href="/dashboard/blood-pressure"
        className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7b0909]"
      >
        {labels.addReading}
      </Link>
    </Card>
  );
}
