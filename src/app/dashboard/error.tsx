"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  void error;
  return (
    <main className="space-y-4">
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Не удалось загрузить данные / Could not load data</h2>
        <p className="text-sm text-muted">Попробуйте обновить страницу / Please refresh the page.</p>
        <Button type="button" className="w-auto px-4" onClick={reset}>
          Retry
        </Button>
      </Card>
    </main>
  );
}
