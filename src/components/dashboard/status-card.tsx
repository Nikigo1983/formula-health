import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/dashboard/status-badge";

type StatusCardProps = {
  title: string;
  statusLabel: string;
};

export function StatusCard({ title, statusLabel }: StatusCardProps) {
  return (
    <Card className="space-y-3">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <StatusBadge label={statusLabel} />
    </Card>
  );
}
