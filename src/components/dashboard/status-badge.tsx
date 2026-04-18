import { cn } from "@/lib/utils";

type StatusBadgeProps = {
  label: string;
};

export function StatusBadge({ label }: StatusBadgeProps) {
  const normalized = label.toLowerCase();
  const isGood = normalized.includes("active") || normalized.includes("актив");
  const isProgress = normalized.includes("progress") || normalized.includes("процесс");
  const isWarning = normalized.includes("await") || normalized.includes("ожида");

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        isGood && "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
        isProgress && "border-amber-500/40 bg-amber-500/10 text-amber-200",
        isWarning && "border-orange-500/40 bg-orange-500/10 text-orange-200",
        !isGood && !isProgress && !isWarning && "border-slate-500/40 bg-slate-500/10 text-slate-200",
      )}
    >
      {label}
    </span>
  );
}
