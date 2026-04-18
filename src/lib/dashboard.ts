import { redirect } from "next/navigation";
import { DOCUMENT_CATEGORIES } from "@/lib/document-categories";
import { getMessages } from "@/lib/i18n/shared";
import { getLocaleFromCookies } from "@/lib/i18n/server";
import { createClient } from "@/supabase/server";
import type { Checkup, Document, Profile } from "@/types/database";

function getFileExtension(filePath: string | null, fileType: string | null) {
  if (filePath) {
    const fileName = filePath.split("/").pop() || "";
    const dotIndex = fileName.lastIndexOf(".");
    if (dotIndex > -1 && dotIndex < fileName.length - 1) {
      return fileName.slice(dotIndex + 1);
    }
  }

  if (fileType?.includes("/")) {
    return fileType.split("/")[1];
  }

  return "file";
}

function buildDownloadFilename(document: Document) {
  const safeTitle = document.title.trim().replace(/[\\/:*?"<>|]+/g, "_") || "document";
  const extension = getFileExtension(document.file_path, document.file_type);
  return `${safeTitle}.${extension}`;
}

export function mapStatusLabel(status: string | null | undefined, dictionary: ReturnType<typeof getMessages>) {
  const key = (status || "").toLowerCase().replace(/\s+/g, "_");
  return dictionary.dashboard.status[key as keyof typeof dictionary.dashboard.status] || status || dictionary.dashboard.status.unknown;
}

export async function getDashboardContext() {
  const locale = await getLocaleFromCookies();
  const dictionary = getMessages(locale);
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, user_id, first_name, last_name, email, phone, birth_date, gender, country, city, role, status, created_at, updated_at",
    )
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    user,
    locale,
    dictionary,
    supabase,
    profile: (profileData as Profile | null) ?? null,
    profileError,
  };
}

export async function getDocumentsForUser(clientId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .select("id, client_id, checkup_id, title, category, description, file_url, file_path, file_type, document_date, created_at")
    .eq("client_id", clientId)
    .order("document_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  const documents = (((data ?? []) as Document[]) || []).filter((item) =>
    DOCUMENT_CATEGORIES.includes(item.category as (typeof DOCUMENT_CATEGORIES)[number]),
  );

  const documentsWithSignedUrl = await Promise.all(
    documents.map(async (document) => {
      if (!document.file_path) {
        return { ...document, signed_url: document.file_url, signed_download_url: document.file_url };
      }
      const { data: signedData, error: signedError } = await supabase.storage
        .from("documents")
        .createSignedUrl(document.file_path, 60 * 15);
      const { data: downloadData, error: downloadError } = await supabase.storage
        .from("documents")
        .createSignedUrl(document.file_path, 60 * 15, { download: buildDownloadFilename(document) });

      if (signedError || downloadError) {
        if (process.env.NODE_ENV === "development") {
          console.error("[documents signed url]", signedError || downloadError);
        }
        return { ...document, signed_url: null, signed_download_url: null };
      }

      return { ...document, signed_url: signedData.signedUrl, signed_download_url: downloadData.signedUrl };
    }),
  );

  return {
    documents: documentsWithSignedUrl,
    error,
  };
}

export async function getLatestDocumentsForUser(clientId: string, limit = 3) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("documents")
    .select("id, client_id, checkup_id, title, category, description, file_url, file_path, file_type, document_date, created_at")
    .eq("client_id", clientId)
    .order("document_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  const documents = ((data ?? []) as Document[]) || [];
  const documentsWithSignedUrl = await Promise.all(
    documents.map(async (document) => {
      if (!document.file_path) {
        return { ...document, signed_url: document.file_url, signed_download_url: document.file_url };
      }

      const { data: signedData, error: signedError } = await supabase.storage
        .from("documents")
        .createSignedUrl(document.file_path, 60 * 15);
      const { data: downloadData, error: downloadError } = await supabase.storage
        .from("documents")
        .createSignedUrl(document.file_path, 60 * 15, { download: buildDownloadFilename(document) });

      if (signedError || downloadError) {
        if (process.env.NODE_ENV === "development") {
          console.error("[latest documents signed url]", signedError || downloadError);
        }
        return { ...document, signed_url: null, signed_download_url: null };
      }

      return { ...document, signed_url: signedData.signedUrl, signed_download_url: downloadData.signedUrl };
    }),
  );

  return {
    documents: documentsWithSignedUrl,
    error,
  };
}

export async function getCheckupsForUser(clientId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("checkups")
    .select("id, client_id, title, status, description, event_date, created_at, updated_at")
    .eq("client_id", clientId)
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  return {
    checkups: ((data ?? []) as Checkup[]) || [],
    error,
  };
}

export async function getDocumentsByCheckupForUser(clientId: string) {
  const { documents, error } = await getDocumentsForUser(clientId);
  const byCheckupId = documents.reduce<Record<string, Document[]>>((acc, doc) => {
    if (!doc.checkup_id) {
      return acc;
    }
    acc[doc.checkup_id] = [...(acc[doc.checkup_id] || []), doc];
    return acc;
  }, {});

  return {
    byCheckupId,
    error,
  };
}
