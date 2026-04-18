import { redirect } from "next/navigation";
import { getLocaleFromCookies } from "@/lib/i18n/server";
import { getMessages } from "@/lib/i18n/shared";
import { createClient } from "@/supabase/server";
import type { Checkup, Document, Profile } from "@/types/database";

export async function getAdminContext() {
  const supabase = await createClient();
  const locale = await getLocaleFromCookies();
  const dictionary = getMessages(locale);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, user_id, first_name, last_name, email, phone, birth_date, gender, country, city, role, status, created_at, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();

  const adminProfile = (profile as Profile | null) ?? null;
  if (!adminProfile || adminProfile.role !== "admin") {
    redirect("/dashboard");
  }

  return {
    locale,
    dictionary,
    user,
    adminProfile,
    supabase,
  };
}

export async function getClientByUserId(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, user_id, first_name, last_name, email, phone, birth_date, gender, country, city, role, status, created_at, updated_at")
    .eq("user_id", userId)
    .eq("role", "client")
    .maybeSingle();

  return (data as Profile | null) ?? null;
}

export async function getClientDocuments(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("documents")
    .select("id, client_id, checkup_id, title, category, description, file_url, file_path, file_type, document_date, created_at")
    .eq("client_id", userId)
    .order("document_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  return ((data ?? []) as Document[]) || [];
}

export async function getClientCheckups(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("checkups")
    .select("id, client_id, title, status, description, event_date, created_at, updated_at")
    .eq("client_id", userId)
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  return ((data ?? []) as Checkup[]) || [];
}
