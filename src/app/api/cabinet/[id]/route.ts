import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const ALLOWED_TYPES = ["general", "dentiste", "kine", "autre"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const admin = createAdminClient();
  const { data: userRow } = await admin.from("users").select("cabinet_id").eq("id", user.id).single();
  if (!userRow || (userRow.cabinet_id as string) !== params.id) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const body = await request.json();
  const { type } = body as { type?: string };
  if (!type || !ALLOWED_TYPES.includes(type)) {
    return NextResponse.json({ error: "Type invalide" }, { status: 400 });
  }

  const { error } = await admin
    .from("cabinets")
    .update({ type })
    .eq("id", params.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
