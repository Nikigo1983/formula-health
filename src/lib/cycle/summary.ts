import type { CycleAnalyticsCore } from "@/lib/cycle/analytics";
import type { Messages } from "@/messages";

type CycleLabels = Messages["dashboard"]["cycleTracker"];

export function formatCycleSummaryText(core: CycleAnalyticsCore, labels: CycleLabels): string {
  switch (core.summary_key) {
    case "no_data":
      return labels.summary.noData;
    case "need_more_data":
      return labels.summary.needMoreData;
    case "late":
      return labels.summary.late.replace("{days}", String(core.delay_days ?? 0));
    case "irregular":
      return labels.summary.irregular.replace("{days}", String(core.average_cycle_length ?? "—"));
    case "regular":
    default:
      return labels.summary.regular.replace("{days}", String(core.average_cycle_length ?? "—"));
  }
}
