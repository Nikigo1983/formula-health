"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { DOCUMENT_CATEGORIES, type DocumentCategory } from "@/lib/document-categories";
import { createClient } from "@/supabase/server";

const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "application/pdf"];

function sanitizeFilename(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/_+/g, "_");
}

function titleFromUploadFileName(fileName: string) {
  const base = fileName.replace(/\.[^.]+$/, "").trim();
  const cleaned = base.replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim();
  return cleaned || "document";
}

function getActionErrorPath(code: string) {
  return `/dashboard/documents?error=${code}`;
}

function getCheckupActionErrorPath(code: string) {
  return `/dashboard/checkups?error=${code}`;
}

function resolveCheckupDocumentInsertErrorCode(error: { code?: string; message?: string; details?: string } | null) {
  if (!error) {
    return "save_failed";
  }

  const combined = `${error.code || ""} ${error.message || ""} ${error.details || ""}`.toLowerCase();
  if (combined.includes("checkup_id") || combined.includes("42703")) {
    return "missing_checkup_column";
  }

  return "save_failed";
}

export async function createDocumentAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const checkupId = String(formData.get("checkup_id") || "").trim() || null;
  const file = formData.get("file");

  if (!title || !category || !(file instanceof File)) {
    redirect(getActionErrorPath("missing_fields"));
  }

  if (!DOCUMENT_CATEGORIES.includes(category as (typeof DOCUMENT_CATEGORIES)[number])) {
    redirect(getActionErrorPath("invalid_category"));
  }

  if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
    redirect(getActionErrorPath("invalid_file_type"));
  }

  const bytes = await file.arrayBuffer();
  const safeName = sanitizeFilename(file.name || "document");
  const filePath = `${user.id}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage.from("documents").upload(filePath, bytes, {
    contentType: file.type,
    upsert: false,
  });

  if (uploadError) {
    if (process.env.NODE_ENV === "development") {
      console.error("[documents upload]", uploadError);
    }
    redirect(getActionErrorPath("upload_failed"));
  }

  const { error: insertError } = await supabase.from("documents").insert({
    client_id: user.id,
    title,
    category,
    description: description || null,
    checkup_id: checkupId,
    file_path: filePath,
    file_url: null,
    file_type: file.type,
    document_date: null,
  });

  if (insertError) {
    await supabase.storage.from("documents").remove([filePath]);
    if (process.env.NODE_ENV === "development") {
      console.error("[documents insert]", insertError);
    }
    redirect(getActionErrorPath("save_failed"));
  }

  revalidatePath("/dashboard/documents");
  revalidatePath("/dashboard/analyses");
  revalidatePath("/dashboard/checkups");
  redirect("/dashboard/documents?success=uploaded");
}

export async function updateDocumentAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const documentId = String(formData.get("document_id") || "").trim();
  const title = String(formData.get("title") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const checkupId = String(formData.get("checkup_id") || "").trim() || null;

  if (!documentId || !title || !category) {
    redirect(getActionErrorPath("missing_fields"));
  }

  if (!DOCUMENT_CATEGORIES.includes(category as (typeof DOCUMENT_CATEGORIES)[number])) {
    redirect(getActionErrorPath("invalid_category"));
  }

  const { error } = await supabase
    .from("documents")
    .update({
      title,
      category,
      description: description || null,
      checkup_id: checkupId,
    })
    .eq("id", documentId)
    .eq("client_id", user.id);

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[documents update]", error);
    }
    redirect(getActionErrorPath("update_failed"));
  }

  revalidatePath("/dashboard/documents");
  revalidatePath("/dashboard/analyses");
  revalidatePath("/dashboard/checkups");
  redirect("/dashboard/documents?success=updated");
}

export async function createCheckupWithAnalysesAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const eventDate = String(formData.get("event_date") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const category: DocumentCategory = "laboratory";

  if (!eventDate) {
    redirect(getCheckupActionErrorPath("missing_event_date"));
  }

  const rawFiles = formData.getAll("analyses");
  const files = rawFiles.filter((item): item is File => item instanceof File && item.size > 0);

  const today = new Date().toISOString().slice(0, 10);
  const status = eventDate < today ? "completed" : "planned";

  const { data: checkupRow, error: checkupError } = await supabase
    .from("checkups")
    .insert({
      client_id: user.id,
      title: `Check-up Armenia ${eventDate}`,
      status,
      description: description || null,
      event_date: eventDate,
    })
    .select("id")
    .single();

  if (checkupError || !checkupRow) {
    if (process.env.NODE_ENV === "development") {
      console.error("[checkups create]", checkupError);
    }
    redirect(getCheckupActionErrorPath("create_failed"));
  }

  const checkupId = checkupRow.id;
  const uploadedPaths: string[] = [];

  const rollback = async () => {
    await supabase.from("documents").delete().eq("checkup_id", checkupId);
    await supabase.from("checkups").delete().eq("id", checkupId).eq("client_id", user.id);
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("documents").remove(uploadedPaths);
    }
  };

  for (const file of files) {
    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      await rollback();
      redirect(getCheckupActionErrorPath("invalid_file_type"));
    }

    const bytes = await file.arrayBuffer();
    const safeName = sanitizeFilename(file.name || "document");
    const filePath = `${user.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage.from("documents").upload(filePath, bytes, {
      contentType: file.type,
      upsert: false,
    });

    if (uploadError) {
      await rollback();
      if (process.env.NODE_ENV === "development") {
        console.error("[checkup analyses upload]", uploadError);
      }
      redirect(getCheckupActionErrorPath("upload_failed"));
    }

    uploadedPaths.push(filePath);

    const { error: insertError } = await supabase.from("documents").insert({
      client_id: user.id,
      checkup_id: checkupId,
      title: titleFromUploadFileName(file.name),
      category,
      description: null,
      file_path: filePath,
      file_url: null,
      file_type: file.type,
      document_date: null,
    });

    if (insertError) {
      await rollback();
      if (process.env.NODE_ENV === "development") {
        console.error("[checkup analyses insert]", insertError);
      }
      redirect(getCheckupActionErrorPath(resolveCheckupDocumentInsertErrorCode(insertError)));
    }
  }

  revalidatePath("/dashboard/checkups");
  revalidatePath("/dashboard/documents");
  revalidatePath("/dashboard/analyses");
  redirect("/dashboard/checkups?success=created");
}

export async function deleteDocumentAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const documentId = String(formData.get("document_id") || "").trim();
  if (!documentId) {
    redirect(getActionErrorPath("missing_document"));
  }

  const { data: existingDoc } = await supabase
    .from("documents")
    .select("id, client_id, file_path")
    .eq("id", documentId)
    .eq("client_id", user.id)
    .maybeSingle();

  if (!existingDoc) {
    redirect(getActionErrorPath("not_found"));
  }

  const { error: deleteError } = await supabase.from("documents").delete().eq("id", documentId).eq("client_id", user.id);
  if (deleteError) {
    if (process.env.NODE_ENV === "development") {
      console.error("[documents delete]", deleteError);
    }
    redirect(getActionErrorPath("delete_failed"));
  }

  if (existingDoc.file_path) {
    await supabase.storage.from("documents").remove([existingDoc.file_path]);
  }

  revalidatePath("/dashboard/documents");
  revalidatePath("/dashboard/analyses");
  revalidatePath("/dashboard/checkups");

  const returnTo = String(formData.get("return_to") || "").trim();
  if (returnTo === "checkups") {
    redirect("/dashboard/checkups?success=doc_deleted");
  }
  redirect("/dashboard/documents?success=deleted");
}

export async function updateCheckupClientAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const checkupId = String(formData.get("checkup_id") || "").trim();
  const eventDate = String(formData.get("event_date") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (!checkupId) {
    redirect(getCheckupActionErrorPath("missing_checkup_id"));
  }
  if (!eventDate) {
    redirect(getCheckupActionErrorPath("missing_event_date"));
  }

  const today = new Date().toISOString().slice(0, 10);
  const status = eventDate < today ? "completed" : "planned";
  const title = `Check-up Armenia ${eventDate}`;

  const { error } = await supabase
    .from("checkups")
    .update({
      title,
      status,
      description: description || null,
      event_date: eventDate,
      updated_at: new Date().toISOString(),
    })
    .eq("id", checkupId)
    .eq("client_id", user.id);

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[checkups client update]", error);
    }
    redirect(getCheckupActionErrorPath("checkup_update_failed"));
  }

  const category: DocumentCategory = "laboratory";
  const rawNew = formData.getAll("new_analyses");
  const newFiles = rawNew.filter((item): item is File => item instanceof File && item.size > 0);
  const uploadedPaths: string[] = [];

  const cleanupNewUploads = async () => {
    if (uploadedPaths.length > 0) {
      await supabase.storage.from("documents").remove(uploadedPaths);
    }
  };

  for (const file of newFiles) {
    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      await cleanupNewUploads();
      redirect(getCheckupActionErrorPath("invalid_file_type"));
    }

    const bytes = await file.arrayBuffer();
    const safeName = sanitizeFilename(file.name || "document");
    const filePath = `${user.id}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage.from("documents").upload(filePath, bytes, {
      contentType: file.type,
      upsert: false,
    });

    if (uploadError) {
      await cleanupNewUploads();
      if (process.env.NODE_ENV === "development") {
        console.error("[checkup edit analyses upload]", uploadError);
      }
      redirect(getCheckupActionErrorPath("upload_failed"));
    }

    uploadedPaths.push(filePath);

    const { error: insertError } = await supabase.from("documents").insert({
      client_id: user.id,
      checkup_id: checkupId,
      title: titleFromUploadFileName(file.name),
      category,
      description: null,
      file_path: filePath,
      file_url: null,
      file_type: file.type,
      document_date: null,
    });

    if (insertError) {
      await cleanupNewUploads();
      if (process.env.NODE_ENV === "development") {
        console.error("[checkup edit analyses insert]", insertError);
      }
      redirect(getCheckupActionErrorPath(resolveCheckupDocumentInsertErrorCode(insertError)));
    }
  }

  revalidatePath("/dashboard/checkups");
  revalidatePath("/dashboard/documents");
  revalidatePath("/dashboard/analyses");
  redirect("/dashboard/checkups?success=checkup_updated");
}

export async function deleteCheckupClientAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const checkupId = String(formData.get("checkup_id") || "").trim();
  if (!checkupId) {
    redirect(getCheckupActionErrorPath("missing_checkup_id"));
  }

  const { data: owned } = await supabase
    .from("checkups")
    .select("id")
    .eq("id", checkupId)
    .eq("client_id", user.id)
    .maybeSingle();

  if (!owned) {
    redirect(getCheckupActionErrorPath("checkup_not_found"));
  }

  const { data: docs, error: docsError } = await supabase
    .from("documents")
    .select("file_path")
    .eq("checkup_id", checkupId)
    .eq("client_id", user.id);

  if (docsError) {
    if (process.env.NODE_ENV === "development") {
      console.error("[checkups delete list docs]", docsError);
    }
    redirect(getCheckupActionErrorPath("checkup_delete_failed"));
  }

  const paths = (docs ?? []).map((row) => row.file_path).filter((path): path is string => Boolean(path));
  if (paths.length > 0) {
    await supabase.storage.from("documents").remove(paths);
  }

  const { error: deleteDocsError } = await supabase.from("documents").delete().eq("checkup_id", checkupId).eq("client_id", user.id);
  if (deleteDocsError) {
    if (process.env.NODE_ENV === "development") {
      console.error("[checkups delete documents]", deleteDocsError);
    }
    redirect(getCheckupActionErrorPath("checkup_delete_failed"));
  }

  const { error: deleteCheckupError } = await supabase.from("checkups").delete().eq("id", checkupId).eq("client_id", user.id);
  if (deleteCheckupError) {
    if (process.env.NODE_ENV === "development") {
      console.error("[checkups delete]", deleteCheckupError);
    }
    redirect(getCheckupActionErrorPath("checkup_delete_failed"));
  }

  revalidatePath("/dashboard/checkups");
  revalidatePath("/dashboard/documents");
  revalidatePath("/dashboard/analyses");
  redirect("/dashboard/checkups?success=checkup_deleted");
}
