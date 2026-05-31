import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifie" }, { status: 401 });

  const { cabinetName, cabinetType } = await request.json();
  if (!cabinetName || !cabinetType) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }

  const admin = createAdminClient();

  // Idempotent — check if already set up
  const { data: existing } = await admin.from("users").select("cabinet_id").eq("id", user.id).single();
  if (existing) return NextResponse.json({ ok: true });

  const { data: cabinet, error: cabinetError } = await admin
    .from("cabinets")
    .insert({ name: cabinetName, type: cabinetType, plan: "gratuit" })
    .select()
    .single();

  if (cabinetError || !cabinet) {
    return NextResponse.json({ error: cabinetError?.message }, { status: 500 });
  }

  const { error: userError } = await admin.from("users").insert({
    id: user.id,
    cabinet_id: cabinet.id,
    role: "admin",
    email: user.email,
  });

  if (userError) {
    return NextResponse.json({ error: userError.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
