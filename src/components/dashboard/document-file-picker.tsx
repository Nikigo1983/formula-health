"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

type DocumentFilePickerProps = {
  id: string;
  name: string;
  accept: string;
  required?: boolean;
  multiple?: boolean;
  chooseFileLabel: string;
  noFileChosenLabel: string;
  /** Shown when `multiple` and more than one file selected, e.g. "Selected: {count}" */
  multipleSelectedTemplate?: string;
};

export function DocumentFilePicker({
  id,
  name,
  accept,
  required,
  multiple,
  chooseFileLabel,
  noFileChosenLabel,
  multipleSelectedTemplate,
}: DocumentFilePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");

  return (
    <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept={accept}
        required={required}
        multiple={multiple}
        onChange={(e) => {
          const list = e.target.files;
          if (!list?.length) {
            setFileName("");
            return;
          }
          if (multiple && list.length > 1 && multipleSelectedTemplate) {
            setFileName(multipleSelectedTemplate.replace("{count}", String(list.length)));
            return;
          }
          setFileName(list[0]?.name ?? "");
        }}
        className={cn(
          "absolute left-0 top-0 h-px w-px overflow-hidden border-0 p-0",
          "whitespace-nowrap [clip-path:inset(50%)]",
        )}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "h-12 shrink-0 rounded-lg border border-border bg-slate-800/80 px-4 text-sm font-semibold text-white outline-none transition-colors",
          "hover:border-accent focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30",
        )}
      >
        {chooseFileLabel}
      </button>
      <span className="min-h-5 text-sm text-muted">{fileName || noFileChosenLabel}</span>
    </div>
  );
}
