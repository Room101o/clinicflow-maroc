import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { patientSchema } from "@/lib/validations/patient";
import { canAddPatient } from "@/lib/plans";

async function getAuthContext() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const admin = createAdminClient();
  const { data } = await admin.from("users").select("cabinet_id").eq("id", user.id).single();
  return data ? { userId: user.id, cabinetId: data.cabinet_id as string } : null;
}

export async function GET(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: "Non authentifie" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search");

  const admin = createAdminClient();
  let query = admin.from("patients").select("*").eq("cabinet_id", ctx.cabinetId).order("nom");
  if (search) {
    query = query.or("nom.ilike.%"+search+"%,prenom.ilike.%"+search+"%,telephone.ilike.%"+search+"%");
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const ctx = await getAuthContext();
  if (!ctx) return NextResponse.json({ error: "Non authentifie" }, { status: 401 });

  const body = await request.json();
  const parsed = patientSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const admin = createAdminClient();

  const { data: cabinet } = await admin.from("cabinets").select("plan").eq("id", ctx.cabinetId).single();
  const { count: patientCount } = await admin.from("patients").select("*", { count: "exact", head: true }).eq("cabinet_id", ctx.cabinetId);
  if (!canAddPatient(cabinet?.plan ?? "gratuit", patientCount ?? 0)) {
    return NextResponse.json({ error: "Limite de patients atteinte. Passez au plan Pro pour en ajouter davantage." }, { status: 403 });
  }

  const { data, error } = await admin
    .from("patients")
    .insert({ ...parsed.data, cabinet_id: ctx.cabinetId })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
