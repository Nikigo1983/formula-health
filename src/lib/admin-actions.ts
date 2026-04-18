"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/supabase/admin";
import { createClient } from "@/supabase/server";

async function ensureAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("user_id", user.id).maybeSingle();
  if (!profile || profile.role !== "admin") {
    throw new Error("Forbidden");
  }
}

const asNullable = (value: FormDataEntryValue | null) => {
  if (!value) return null;
  const text = String(value).trim();
  return text.length > 0 ? text : null;
};

export async function createClientAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();

  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "").trim();
  const firstName = String(formData.get("first_name") || "").trim();
  const lastName = String(formData.get("last_name") || "").trim();

  if (!email || !password || !firstName || !lastName) {
    throw new Error("Missing required fields");
  }

  const { data: userResult, error: userError } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      first_name: firstName,
      last_name: lastName,
    },
  });

  if (userError || !userResult.user) {
    throw new Error(userError?.message || "Failed to create auth user");
  }

  const profilePayload = {
    user_id: userResult.user.id,
    first_name: firstName,
    last_name: lastName,
    email,
    phone: asNullable(formData.get("phone")),
    birth_date: asNullable(formData.get("birth_date")),
    gender: asNullable(formData.get("gender")),
    country: asNullable(formData.get("country")),
    city: asNullable(formData.get("city")),
    status: asNullable(formData.get("status")) || "active",
    role: "client",
  };

  const { error: profileError } = await adminSupabase.from("profiles").insert(profilePayload);
  if (profileError) {
    await adminSupabase.auth.admin.deleteUser(userResult.user.id);
    throw new Error(profileError.message || "Failed to create profile");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/clients");
  redirect(`/admin/clients/${userResult.user.id}?created=1`);
}

export async function updateClientAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();
  const userId = String(formData.get("user_id") || "").trim();
  if (!userId) throw new Error("Missing user_id");

  const { error } = await adminSupabase
    .from("profiles")
    .update({
      first_name: String(formData.get("first_name") || "").trim(),
      last_name: String(formData.get("last_name") || "").trim(),
      phone: asNullable(formData.get("phone")),
      birth_date: asNullable(formData.get("birth_date")),
      gender: asNullable(formData.get("gender")),
      country: asNullable(formData.get("country")),
      city: asNullable(formData.get("city")),
      status: asNullable(formData.get("status")) || "active",
      updated_at: new Date().toISOString(),
    })
    .eq("user_id", userId)
    .eq("role", "client");

  if (error) throw new Error(error.message || "Failed to update profile");
  revalidatePath(`/admin/clients/${userId}`);
  revalidatePath(`/admin/clients/${userId}/edit`);
  redirect(`/admin/clients/${userId}?updated=1`);
}

export async function createDocumentAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();
  const clientId = String(formData.get("client_id") || "").trim();
  if (!clientId) throw new Error("Missing client_id");

  const { error } = await adminSupabase.from("documents").insert({
    client_id: clientId,
    title: String(formData.get("title") || "").trim(),
    category: String(formData.get("category") || "").trim(),
    description: asNullable(formData.get("description")),
    file_url: asNullable(formData.get("file_url")),
    file_type: asNullable(formData.get("file_type")),
    document_date: asNullable(formData.get("document_date")),
  });
  if (error) throw new Error(error.message || "Failed to add document");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath(`/admin/clients/${clientId}/documents`);
}

export async function updateDocumentAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();
  const documentId = String(formData.get("document_id") || "").trim();
  const clientId = String(formData.get("client_id") || "").trim();
  if (!documentId || !clientId) throw new Error("Missing document params");

  const { error } = await adminSupabase
    .from("documents")
    .update({
      title: String(formData.get("title") || "").trim(),
      category: String(formData.get("category") || "").trim(),
      description: asNullable(formData.get("description")),
      file_url: asNullable(formData.get("file_url")),
      file_type: asNullable(formData.get("file_type")),
      document_date: asNullable(formData.get("document_date")),
    })
    .eq("id", documentId)
    .eq("client_id", clientId);
  if (error) throw new Error(error.message || "Failed to update document");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath(`/admin/clients/${clientId}/documents`);
}

export async function deleteDocumentAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();
  const documentId = String(formData.get("document_id") || "").trim();
  const clientId = String(formData.get("client_id") || "").trim();
  if (!documentId || !clientId) throw new Error("Missing document params");
  const { error } = await adminSupabase.from("documents").delete().eq("id", documentId).eq("client_id", clientId);
  if (error) throw new Error(error.message || "Failed to delete document");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath(`/admin/clients/${clientId}/documents`);
}

export async function createCheckupAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();
  const clientId = String(formData.get("client_id") || "").trim();
  if (!clientId) throw new Error("Missing client_id");

  const { error } = await adminSupabase.from("checkups").insert({
    client_id: clientId,
    title: String(formData.get("title") || "").trim(),
    status: String(formData.get("status") || "planned").trim() || "planned",
    description: asNullable(formData.get("description")),
    event_date: asNullable(formData.get("event_date")),
  });
  if (error) throw new Error(error.message || "Failed to add check-up");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath(`/admin/clients/${clientId}/checkups`);
}

export async function updateCheckupAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();
  const checkupId = String(formData.get("checkup_id") || "").trim();
  const clientId = String(formData.get("client_id") || "").trim();
  if (!checkupId || !clientId) throw new Error("Missing checkup params");

  const { error } = await adminSupabase
    .from("checkups")
    .update({
      title: String(formData.get("title") || "").trim(),
      status: String(formData.get("status") || "planned").trim() || "planned",
      description: asNullable(formData.get("description")),
      event_date: asNullable(formData.get("event_date")),
      updated_at: new Date().toISOString(),
    })
    .eq("id", checkupId)
    .eq("client_id", clientId);

  if (error) throw new Error(error.message || "Failed to update check-up");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath(`/admin/clients/${clientId}/checkups`);
}

export async function deleteCheckupAction(formData: FormData) {
  await ensureAdmin();
  const adminSupabase = createAdminClient();
  const checkupId = String(formData.get("checkup_id") || "").trim();
  const clientId = String(formData.get("client_id") || "").trim();
  if (!checkupId || !clientId) throw new Error("Missing checkup params");

  const { error } = await adminSupabase.from("checkups").delete().eq("id", checkupId).eq("client_id", clientId);
  if (error) throw new Error(error.message || "Failed to delete check-up");
  revalidatePath(`/admin/clients/${clientId}`);
  revalidatePath(`/admin/clients/${clientId}/checkups`);
}
