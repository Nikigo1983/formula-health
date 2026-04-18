"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { DocumentCard } from "@/components/dashboard/document-card";
import { DOCUMENT_CATEGORIES } from "@/lib/document-categories";
import { deleteDocumentAction, updateDocumentAction } from "@/lib/document-actions";
import type { Checkup, Document } from "@/types/database";

type DocumentItemProps = {
  document: Document;
  locale: "ru" | "en";
  labels: {
    category: string;
    uploadDate: string;
    fileType: string;
    description: string;
    open: string;
    download: string;
    edit: string;
    cancel: string;
    save: string;
    delete: string;
    checkupBadgePrefix: string;
  };
  categoryLabels: Record<string, string>;
  checkups: Checkup[];
  withoutCheckupLabel: string;
  chooseCheckupOption: string;
  notProvided: string;
};

export function DocumentItem({
  document,
  locale,
  labels,
  categoryLabels,
  checkups,
  withoutCheckupLabel,
  chooseCheckupOption,
  notProvided,
}: DocumentItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const linkedCheckup = document.checkup_id ? checkups.find((c) => c.id === document.checkup_id) : undefined;
  const checkupBadge =
    linkedCheckup?.event_date != null && linkedCheckup.event_date !== ""
      ? `${labels.checkupBadgePrefix}: ${new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
          day: "2-digit",
          month: locale === "ru" ? "2-digit" : "short",
          year: "numeric",
        }).format(new Date(linkedCheckup.event_date))}`
      : linkedCheckup
        ? `${labels.checkupBadgePrefix}: ${linkedCheckup.title}`
        : null;
  const actionButtonClass =
    "inline-flex h-9 items-center justify-center rounded-md border border-border bg-slate-800/80 px-3 text-sm font-semibold text-white transition-colors hover:border-accent hover:text-white";

  return (
    <div className="space-y-3">
      <DocumentCard
        document={{ ...document, category: categoryLabels[document.category] || document.category }}
        locale={locale}
        checkupBadge={checkupBadge}
        labels={{
          category: labels.category,
          uploadDate: labels.uploadDate,
          fileType: labels.fileType,
          description: labels.description,
          open: labels.open,
          download: labels.download,
        }}
        notProvided={notProvided}
        extraActions={
          <>
            <button type="button" onClick={() => setIsEditing((prev) => !prev)} className={actionButtonClass}>
              {isEditing ? labels.cancel : labels.edit}
            </button>
            <form action={deleteDocumentAction}>
              <input type="hidden" name="document_id" value={document.id} />
              <button type="submit" className={actionButtonClass}>
                {labels.delete}
              </button>
            </form>
          </>
        }
      />
      {isEditing ? (
        <Card className="space-y-4 p-4">
          <form action={updateDocumentAction} className="grid gap-3">
            <input type="hidden" name="document_id" value={document.id} />
            <Input name="title" defaultValue={document.title} required />
            <select
              name="category"
              defaultValue={document.category}
              className="h-12 w-full rounded-lg border border-border bg-slate-800/80 px-4 text-sm text-white outline-none"
            >
              {DOCUMENT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {categoryLabels[category] || category}
                </option>
              ))}
            </select>
            <select
              name="checkup_id"
              defaultValue={document.checkup_id || ""}
              className="h-12 w-full rounded-lg border border-border bg-slate-800/80 px-4 text-sm text-white outline-none"
            >
              <option value="">{withoutCheckupLabel}</option>
              {checkups.length > 0 ? (
                <option value="" disabled>
                  {chooseCheckupOption}
                </option>
              ) : null}
              {checkups.map((checkup) => (
                <option key={checkup.id} value={checkup.id}>
                  {`Check-up: ${checkup.event_date || checkup.title}`}
                </option>
              ))}
            </select>
            <textarea
              name="description"
              defaultValue={document.description || ""}
              className="min-h-24 w-full rounded-lg border border-border bg-slate-800/80 px-4 py-3 text-sm text-white outline-none"
            />
            <SubmitButton label={labels.save} className="w-auto px-4" />
          </form>
        </Card>
      ) : null}
    </div>
  );
}
