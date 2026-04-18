import Link from "next/link";
import { Card } from "@/components/ui/card";
import { getCycleWidgetData } from "@/lib/cycle/queries";
import type { CycleAnalyticsCore } from "@/lib/cycle/analytics";
import type { Messages } from "@/messages";

type CycleLabels = Messages["dashboard"]["cycleTracker"];

function statusLabel(core: CycleAnalyticsCore, labels: CycleLabels): string {
  if (core.cycle_starts_recorded === 0) return "—";
  if (!core.predicted_next_period) return labels.statusUnknown;
  if (core.period_status === "late") return labels.statusLate;
  if (core.period_status === "today") return labels.statusToday;
  if (core.period_status === "upcoming") return labels.statusUpcoming;
  return labels.statusUnknown;
}

export async function CycleTrackerWidget({ userId, labels }: { userId: string; labels: CycleLabels }) {
  const { core, summary_text } = await getCycleWidgetData(userId, labels);
  const hasAny = core.cycle_starts_recorded > 0;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">{labels.widgetTitle}</h2>
        <Link href="/dashboard/cycle-tracker" className="text-sm font-semibold text-white underline underline-offset-4">
          {labels.viewCalendar}
        </Link>
      </div>

      {!hasAny ? (
        <p className="text-sm text-muted">{labels.widgetEmpty}</p>
      ) : (
        <div className="grid gap-3 text-sm text-slate-200 sm:grid-cols-3">
          <div className="rounded-lg border border-border/70 bg-slate-800/40 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{labels.lastPeriod}</p>
            <p className="mt-1 text-base font-semibold text-white">{core.last_period_date ?? "—"}</p>
          </div>
          <div className="rounded-lg border border-border/70 bg-slate-800/40 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{labels.nextExpected}</p>
            <p className="mt-1 text-base font-semibold text-white">{core.predicted_next_period ?? "—"}</p>
          </div>
          <div className="rounded-lg border border-border/70 bg-slate-800/40 px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{labels.statusLabel}</p>
            <p className="mt-1 text-base font-semibold text-white">{statusLabel(core, labels)}</p>
          </div>
        </div>
      )}

      {hasAny ? <p className="text-sm leading-relaxed text-muted">{summary_text}</p> : null}

      <Link
        href="/dashboard/cycle-tracker"
        className="inline-flex h-10 items-center justify-center rounded-lg border border-accent bg-accent px-4 text-sm font-semibold text-white transition-colors hover:bg-[#7b0909]"
      >
        {labels.addCycle}
      </Link>
    </Card>
  );
}
