import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function getAuthContext() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const admin = createAdminClient();
  const { data } = await admin.from("users").select("cabinet_id").eq("id", user.id).single();
  return data ? { userId: user.id, cabinetId: data.cabinet_id as string } : null;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const body = await request.json();
  const { statut } = body as { statut: string };
  if (!["en_attente", "payee", "annulee"].includes(statut)) {
    return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("factures")
    .update({ statut })
    .eq("id", params.id)
    .eq("cabinet_id", ctx.cabinetId)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
