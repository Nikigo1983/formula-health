export const DOCUMENT_CATEGORIES = ["consultations", "diagnostics", "laboratory"] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];
