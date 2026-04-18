import { Card } from "@/components/ui/card";

type AdminSummaryCardProps = {
  title: string;
  value: number;
};

export function AdminSummaryCard({ title, value }: AdminSummaryCardProps) {
  return (
    <Card className="space-y-2">
      <p className="text-sm text-muted">{title}</p>
      <p className="text-3xl font-semibold text-white">{value}</p>
    </Card>
  );
}
