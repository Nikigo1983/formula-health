"use client";

import { useRef, useState, useTransition } from "react";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { createCheckupWithAnalysesAction } from "@/lib/document-actions";
import { cn } from "@/lib/utils";

function fileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export type CheckupCreateFormLabels = {
  eventDateLabel: string;
  commentLabel: string;
  commentHint: string;
  optionalFieldSuffix: string;
  uploadAnalysesLabel: string;
  uploadAnalysesHint: string;
  chooseFileButton: string;
  addMoreFilesButton: string;
  noFilesYet: string;
  removeFileButton: string;
  createButton: string;
  createPending: string;
  filesCountTemplate: string;
};

type CheckupCreateFormProps = {
  labels: CheckupCreateFormLabels;
};

export function CheckupCreateForm({ labels }: CheckupCreateFormProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  const mergeIncoming = (list: FileList | null) => {
    if (!list?.length) {
      return;
    }

    // FileList is live: clearing the input empties the same FileList before React runs the
    // state updater. Snapshot File instances immediately, then reset the input.
    const incoming = Array.from(list, (item) => item).filter((file) => file.size > 0);
    if (!incoming.length) {
      return;
    }

    setFiles((prev) => {
      const seen = new Set(prev.map(fileKey));
      const next = [...prev];
      for (const file of incoming) {
        const key = fileKey(file);
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        next.push(file);
      }
      return next;
    });

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const removeAt = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        startTransition(() => {
          void (async () => {
            const fd = new FormData(form);
            fd.delete("analyses");
            for (const file of files) {
              fd.append("analyses", file);
            }
            await createCheckupWithAnalysesAction(fd);
          })();
        });
      }}
    >
      <FormField label={labels.eventDateLabel} htmlFor="event_date">
        <input
          id="event_date"
          name="event_date"
          type="date"
          required
          disabled={isPending}
          className="h-12 w-full rounded-lg border border-border bg-slate-800/80 px-4 text-sm text-white outline-none disabled:opacity-60"
        />
      </FormField>
      <FormField label={`${labels.commentLabel} ${labels.optionalFieldSuffix}`} htmlFor="description">
        <textarea
          id="description"
          name="description"
          placeholder={labels.commentHint}
          disabled={isPending}
          className="min-h-20 w-full rounded-lg border border-border bg-slate-800/80 px-4 py-3 text-sm text-white outline-none disabled:opacity-60"
        />
      </FormField>

      <FormField label={labels.uploadAnalysesLabel} htmlFor="checkup_analyses_input">
        <div className="relative">
          <input
            ref={inputRef}
            id="checkup_analyses_input"
            type="file"
            accept="image/jpeg,image/png,application/pdf"
            multiple
            className={cn(
              "absolute left-0 top-0 h-px w-px overflow-hidden border-0 p-0",
              "whitespace-nowrap [clip-path:inset(50%)]",
            )}
            onChange={(e) => mergeIncoming(e.target.files)}
            tabIndex={-1}
          />
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isPending}
            className={cn(
              "h-12 shrink-0 rounded-lg border border-border bg-slate-800/80 px-4 text-sm font-semibold text-white outline-none transition-colors",
              "hover:border-accent focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30",
              "disabled:cursor-not-allowed disabled:opacity-60",
            )}
          >
            {files.length === 0 ? labels.chooseFileButton : labels.addMoreFilesButton}
          </button>
          <span className="text-sm text-muted">
            {files.length > 0 ? labels.filesCountTemplate.replace("{count}", String(files.length)) : labels.noFilesYet}
          </span>
        </div>
        </div>
      </FormField>

      {files.length > 0 ? (
        <ul className="divide-y divide-border rounded-lg border border-border bg-slate-800/40 text-sm text-white">
          {files.map((file, index) => (
            <li key={fileKey(file)} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="min-w-0 truncate" title={file.name}>
                {file.name}
              </span>
              <button
                type="button"
                onClick={() => removeAt(index)}
                disabled={isPending}
                className="shrink-0 text-xs font-semibold text-rose-300 hover:text-rose-200 disabled:opacity-50"
              >
                {labels.removeFileButton}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="text-xs text-muted">{labels.uploadAnalysesHint}</p>

      <Button type="submit" disabled={isPending} className="w-auto px-4">
        {isPending ? labels.createPending : labels.createButton}
      </Button>
    </form>
  );
}
