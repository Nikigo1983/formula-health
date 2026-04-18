"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main>
      <Card className="space-y-3">
        <h2 className="text-lg font-semibold text-white">Не удалось загрузить admin page / Could not load admin page</h2>
        <Button type="button" className="w-auto px-4" onClick={reset}>
          Retry
        </Button>
      </Card>
    </main>
  );
}
