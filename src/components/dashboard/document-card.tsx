import { Card } from "@/components/ui/card";
import { InfoRow } from "@/components/dashboard/info-row";
import type { ReactNode } from "react";
import type { Document } from "@/types/database";

type DocumentCardProps = {
  document: Document;
  locale: "ru" | "en";
  /** Подпись привязки к чекапу (дата), если есть */
  checkupBadge?: string | null;
  labels: {
    category: string;
    uploadDate: string;
    fileType: string;
    description: string;
    open: string;
    download: string;
  };
  notProvided: string;
  extraActions?: ReactNode;
};

export function DocumentCard({ document, locale, checkupBadge, labels, notProvided, extraActions }: DocumentCardProps) {
  const formattedDate = document.created_at
    ? new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-US", {
        day: "2-digit",
        month: locale === "ru" ? "2-digit" : "short",
        year: "numeric",
      }).format(new Date(document.created_at))
    : notProvided;
  const fileType = document.file_type || notProvided;
  const description = document.description || notProvided;

  const openUrl = document.signed_url || document.file_url;
  const downloadUrl = document.signed_download_url || openUrl;
  const actionButtonClass =
    "inline-flex h-9 items-center justify-center rounded-md border border-border bg-slate-800/80 px-3 text-sm font-semibold text-white transition-colors hover:border-accent hover:text-white";
  const disabledActionClass =
    "inline-flex h-9 items-center justify-center rounded-md border border-border/60 bg-slate-800/50 px-3 text-sm font-semibold text-muted";

  return (
    <Card className="space-y-3">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-white">{document.title}</h3>
        {checkupBadge ? (
          <span className="inline-flex max-w-full items-center rounded-full border border-accent/50 bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
            {checkupBadge}
          </span>
        ) : null}
      </div>
      <div className="space-y-1">
        <InfoRow label={labels.category} value={document.category} />
        <InfoRow label={labels.uploadDate} value={formattedDate} />
        <InfoRow label={labels.fileType} value={fileType} />
        <InfoRow label={labels.description} value={description} />
      </div>
      <div className="flex flex-wrap gap-2">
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
        {extraActions}
      </div>
    </Card>
  );
}
