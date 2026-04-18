import { NextResponse } from "next/server";
import { createClient } from "@/supabase/server";
import { requireFemaleProfileForCycleApi } from "@/lib/cycle/api-access";

type RouteParams = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: RouteParams) {
  const { id } = await params;
  const gate = await requireFemaleProfileForCycleApi();
  if (!gate.ok) return gate.response;

  const supabase = await createClient();
  const { error } = await supabase.from("cycle_entries").delete().eq("id", id).eq("user_id", gate.userId);

  if (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("[cycle delete]", error);
    }
    return NextResponse.json({ error: "Failed to delete cycle" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
