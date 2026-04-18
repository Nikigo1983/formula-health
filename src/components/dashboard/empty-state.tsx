import { Card } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
};

export function EmptyState({ title }: EmptyStateProps) {
  return (
    <Card className="border-dashed text-center">
      <p className="text-sm text-muted">{title}</p>
    </Card>
  );
}
