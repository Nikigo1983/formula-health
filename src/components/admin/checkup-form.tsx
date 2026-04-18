"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/auth/form-field";
import type { Checkup } from "@/types/database";

type CheckupFormProps = {
  clientId: string;
  submitLabel: string;
  onSubmit: (formData: FormData) => Promise<void>;
  initial?: Partial<Checkup>;
  labels: Record<string, string>;
  checkupId?: string;
};

export function CheckupForm({ clientId, submitLabel, onSubmit, initial, labels, checkupId }: CheckupFormProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <Card>
      <form
        className="space-y-4"
        action={(formData) => {
          startTransition(async () => {
            await onSubmit(formData);
          });
        }}
      >
        <input type="hidden" name="client_id" value={clientId} />
        {checkupId ? <input type="hidden" name="checkup_id" value={checkupId} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={labels.title} htmlFor={`checkup-title-${checkupId || "new"}`}>
            <Input id={`checkup-title-${checkupId || "new"}`} name="title" defaultValue={initial?.title || ""} required />
          </FormField>
          <FormField label={labels.status} htmlFor={`checkup-status-${checkupId || "new"}`}>
            <Input
              id={`checkup-status-${checkupId || "new"}`}
              name="status"
              defaultValue={initial?.status || "planned"}
              required
            />
          </FormField>
        </div>
        <FormField label={labels.description} htmlFor={`checkup-description-${checkupId || "new"}`}>
          <textarea
            id={`checkup-description-${checkupId || "new"}`}
            name="description"
            defaultValue={initial?.description || ""}
            className="min-h-24 w-full rounded-lg border border-border bg-slate-800/80 px-4 py-3 text-sm text-white outline-none"
          />
        </FormField>
        <FormField label={labels.eventDate} htmlFor={`checkup-event-date-${checkupId || "new"}`}>
          <Input
            id={`checkup-event-date-${checkupId || "new"}`}
            name="event_date"
            type="date"
            defaultValue={initial?.event_date || ""}
          />
        </FormField>
        <Button type="submit" isLoading={isPending}>
          {submitLabel}
        </Button>
      </form>
    </Card>
  );
}
