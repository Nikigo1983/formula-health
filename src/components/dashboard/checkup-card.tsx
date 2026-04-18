"use client";

import { useRef, useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/auth/form-field";
import { Button } from "@/components/ui/button";
import { InfoRow } from "@/components/dashboard/info-row";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { deleteCheckupClientAction, deleteDocumentAction, updateCheckupClientAction } from "@/lib/document-actions";
import { cn } from "@/lib/utils";
import type { Checkup, Document } from "@/types/database";

function fileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

export type CheckupCardLabels = {
  date: string;
  description: string;
  analyses: string;
  open: string;
  download: string;
};

export type CheckupCardManageLabels = {
  editCheckup: string;
  deleteCheckup: string;
  saveCheckup: string;
  saveCheckupPending: string;
  cancelEdit: string;
  deleteCheckupConfirm: string;
  removeAnalysisFromCheckup: string;
  removeDocumentConfirm: string;
  currentAnalysesInEditCaption: string;
  addAnalysesInEditLabel: string;
  addAnalysesInEditHint: string;
  chooseFileButton: string;
  addMoreFilesButton: string;
  noNewFilesYet: string;
  filesQueuedTemplate: string;
  removeQueuedFile: string;
};

type CheckupCardProps = {
  checkup: Checkup;
  documents: Document[];
  labels: CheckupCardLabels;
  statusLabel: string;
  notProvided: string;
  manageable?: boolean;
  manageLabels?: CheckupCardManageLabels;
};

const actionButtonClass =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-border bg-slate-800/80 px-3 text-sm font-semibold text-white transition-colors hover:border-accent hover:text-white";
const disabledActionClass =
  "inline-flex h-9 shrink-0 items-center justify-center rounded-md border border-border/60 bg-slate-800/50 px-3 text-sm font-semibold text-muted";

export function CheckupCard({ checkup, documents, labels, statusLabel, notProvided, manageable, manageLabels }: CheckupCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [isPending, startTransition] = useTransition();
  const eventDateRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canManage = Boolean(manageable && manageLabels);

  const eventDateDisplay = checkup.event_date ? new Date(checkup.event_date).toLocaleDateString() : notProvided;
  const descriptionDisplay = checkup.description || notProvided;
  const eventDateValue = checkup.event_date ? String(checkup.event_date).slice(0, 10) : "";

  const mergeIncoming = (list: FileList | null) => {
    if (!list?.length) {
      return;
    }
    const incoming = Array.from(list, (item) => item).filter((file) => file.size > 0);
    if (!incoming.length) {
      return;
    }
    setNewFiles((prev) => {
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
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setNewFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const saveCheckup = () => {
    startTransition(() => {
      void (async () => {
        const fd = new FormData();
        fd.set("checkup_id", checkup.id);
        fd.set("event_date", eventDateRef.current?.value ?? "");
        fd.set("description", descriptionRef.current?.value ?? "");
        for (const file of newFiles) {
          fd.append("new_analyses", file);
        }
        await updateCheckupClientAction(fd);
      })();
    });
  };

  const renderAnalysisRow = (document: Document, showRemoveFromCheckup: boolean) => {
    const openUrl = document.signed_url || document.file_url;
    const downloadUrl = document.signed_download_url || openUrl;
    return (
      <li
        key={document.id}
        className="flex flex-col gap-2 rounded-lg border border-border/70 px-3 py-2 sm:flex-row sm:items-center sm:justify-between"
      >
        <span className="min-w-0 flex-1 text-sm text-slate-200">{document.title}</span>
        <div className="flex flex-wrap items-center gap-2">
          {openUrl ? (
            <a href={openUrl} target="_blank" rel="noreferrer" className={actionButtonClass}>
              {labels.open}
            </a>
          ) : (
            <span className={disabledActionClass}>{labels.open}</span>
          )}
          {downloadUrl ? (
            <a href={downloadUrl} rel="noreferrer" className={actionButtonClass}>
              {labels.download}
            </a>
          ) : (
            <span className={disabledActionClass}>{labels.download}</span>
          )}
          {showRemoveFromCheckup ? (
            <form
              action={deleteDocumentAction}
              className="inline"
              onSubmit={(e) => {
                if (!window.confirm(manageLabels!.removeDocumentConfirm)) {
                  e.preventDefault();
                }
              }}
            >
              <input type="hidden" name="document_id" value={document.id} />
              <input type="hidden" name="return_to" value="checkups" />
              <button
                type="submit"
                className="text-sm font-semibold text-rose-300 underline-offset-4 hover:text-rose-200 hover:underline"
              >
                {manageLabels!.removeAnalysisFromCheckup}
              </button>
            </form>
          ) : null}
        </div>
      </li>
    );
  };

  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 flex-1 text-lg font-semibold text-white">{checkup.title}</h3>
        {canManage && !isEditing ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className={cn(actionButtonClass, "border-accent/40 bg-accent/20")}
            >
              {manageLabels!.editCheckup}
            </button>
            <form
              action={deleteCheckupClientAction}
              onSubmit={(e) => {
                if (!window.confirm(manageLabels!.deleteCheckupConfirm)) {
                  e.preventDefault();
                }
              }}
            >
              <input type="hidden" name="checkup_id" value={checkup.id} />
              <button type="submit" className={cn(actionButtonClass, "border-rose-900/60 text-rose-200 hover:border-rose-700")}>
                {manageLabels!.deleteCheckup}
              </button>
            </form>
          </div>
        ) : null}
      </div>

      <StatusBadge label={statusLabel} />

      {canManage && isEditing ? (
        <div className="space-y-4">
          <FormField label={labels.date} htmlFor={`event_date_${checkup.id}`}>
            <input
              ref={eventDateRef}
              id={`event_date_${checkup.id}`}
              name="event_date"
              type="date"
              required
              defaultValue={eventDateValue}
              disabled={isPending}
              className="h-12 w-full rounded-lg border border-border bg-slate-800/80 px-4 text-sm text-white outline-none disabled:opacity-60"
            />
          </FormField>
          <FormField label={labels.description} htmlFor={`description_${checkup.id}`}>
            <textarea
              ref={descriptionRef}
              id={`description_${checkup.id}`}
              name="description"
              defaultValue={checkup.description ?? ""}
              disabled={isPending}
              className="min-h-20 w-full rounded-lg border border-border bg-slate-800/80 px-4 py-3 text-sm text-white outline-none disabled:opacity-60"
            />
          </FormField>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-white">{manageLabels!.currentAnalysesInEditCaption}</p>
            {documents.length > 0 ? (
              <ul className="space-y-2">{documents.map((document) => renderAnalysisRow(document, true))}</ul>
            ) : (
              <p className="text-sm text-muted">{notProvided}</p>
            )}
          </div>

          <FormField label={manageLabels!.addAnalysesInEditLabel} htmlFor={`new_analyses_${checkup.id}`}>
            <div className="relative">
              <input
                ref={fileInputRef}
                id={`new_analyses_${checkup.id}`}
                type="file"
                accept="image/jpeg,image/png,application/pdf"
                multiple
                disabled={isPending}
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
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPending}
                  className={cn(
                    "h-12 shrink-0 rounded-lg border border-border bg-slate-800/80 px-4 text-sm font-semibold text-white outline-none transition-colors",
                    "hover:border-accent focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                  )}
                >
                  {newFiles.length === 0 ? manageLabels!.chooseFileButton : manageLabels!.addMoreFilesButton}
                </button>
                <span className="text-sm text-muted">
                  {newFiles.length > 0
                    ? manageLabels!.filesQueuedTemplate.replace("{count}", String(newFiles.length))
                    : manageLabels!.noNewFilesYet}
                </span>
              </div>
            </div>
          </FormField>
          {newFiles.length > 0 ? (
            <ul className="divide-y divide-border rounded-lg border border-border bg-slate-800/40 text-sm text-white">
              {newFiles.map((file, index) => (
                <li key={fileKey(file)} className="flex items-center justify-between gap-3 px-3 py-2">
                  <span className="min-w-0 truncate" title={file.name}>
                    {file.name}
                  </span>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => setNewFiles((prev) => prev.filter((_, i) => i !== index))}
                    className="shrink-0 text-xs font-semibold text-rose-300 hover:text-rose-200 disabled:opacity-50"
                  >
                    {manageLabels!.removeQueuedFile}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="text-xs text-muted">{manageLabels!.addAnalysesInEditHint}</p>

          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={isPending} onClick={saveCheckup} className="w-auto px-4">
              {isPending ? manageLabels!.saveCheckupPending : manageLabels!.saveCheckup}
            </Button>
            <button type="button" disabled={isPending} onClick={cancelEditing} className={actionButtonClass}>
              {manageLabels!.cancelEdit}
            </button>
          </div>

          <form
            action={deleteCheckupClientAction}
            className="border-t border-border/60 pt-3"
            onSubmit={(e) => {
              if (!window.confirm(manageLabels!.deleteCheckupConfirm)) {
                e.preventDefault();
              }
            }}
          >
            <input type="hidden" name="checkup_id" value={checkup.id} />
            <button
              type="submit"
              disabled={isPending}
              className="text-sm font-semibold text-rose-300 underline-offset-4 hover:text-rose-200 hover:underline disabled:opacity-50"
            >
              {manageLabels!.deleteCheckup}
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-1">
          <InfoRow label={labels.date} value={eventDateDisplay} />
          <InfoRow label={labels.description} value={descriptionDisplay} />
        </div>
      )}

      {!isEditing ? (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-white">{labels.analyses}</p>
          {documents.length > 0 ? (
            <ul className="space-y-2">{documents.map((document) => renderAnalysisRow(document, false))}</ul>
          ) : (
            <p className="text-sm text-muted">{notProvided}</p>
          )}
        </div>
      ) : null}
    </Card>
  );
}
