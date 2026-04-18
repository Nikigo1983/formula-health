import { NextResponse } from "next/server";
import { createClient } from "@/supabase/server";
import { isProfileFemaleForCycle } from "@/lib/cycle-tracker-access";

export async function requireFemaleProfileForCycleApi(): Promise<
  { ok: true; userId: string } | { ok: false; response: NextResponse }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const { data: profile } = await supabase.from("profiles").select("gender").eq("user_id", user.id).maybeSingle();

  if (!isProfileFemaleForCycle(profile?.gender)) {
    return { ok: false, response: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { ok: true, userId: user.id };
}
