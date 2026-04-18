"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/auth/form-field";
import type { Document } from "@/types/database";

type DocumentFormProps = {
  clientId: string;
  submitLabel: string;
  onSubmit: (formData: FormData) => Promise<void>;
  initial?: Partial<Document>;
  labels: Record<string, string>;
  documentId?: string;
};

export function DocumentForm({ clientId, submitLabel, onSubmit, initial, labels, documentId }: DocumentFormProps) {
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
        {documentId ? <input type="hidden" name="document_id" value={documentId} /> : null}
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label={labels.title} htmlFor={`title-${documentId || "new"}`}>
            <Input id={`title-${documentId || "new"}`} name="title" defaultValue={initial?.title || ""} required />
          </FormField>
          <FormField label={labels.category} htmlFor={`category-${documentId || "new"}`}>
            <Input id={`category-${documentId || "new"}`} name="category" defaultValue={initial?.category || ""} required />
          </FormField>
        </div>
        <FormField label={labels.description} htmlFor={`description-${documentId || "new"}`}>
          <textarea
            id={`description-${documentId || "new"}`}
            name="description"
            defaultValue={initial?.description || ""}
            className="min-h-24 w-full rounded-lg border border-border bg-slate-800/80 px-4 py-3 text-sm text-white outline-none"
          />
        </FormField>
        <div className="grid gap-4 sm:grid-cols-3">
          <FormField label={labels.fileUrl} htmlFor={`file_url-${documentId || "new"}`}>
            <Input id={`file_url-${documentId || "new"}`} name="file_url" defaultValue={initial?.file_url || ""} />
          </FormField>
          <FormField label={labels.fileType} htmlFor={`file_type-${documentId || "new"}`}>
            <Input id={`file_type-${documentId || "new"}`} name="file_type" defaultValue={initial?.file_type || ""} />
          </FormField>
          <FormField label={labels.documentDate} htmlFor={`document_date-${documentId || "new"}`}>
            <Input
              id={`document_date-${documentId || "new"}`}
              name="document_date"
              type="date"
              defaultValue={initial?.document_date || ""}
            />
          </FormField>
        </div>
        <Button type="submit" isLoading={isPending}>
          {submitLabel}
        </Button>
      </form>
    </Card>
  );
}
