import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SettingsForm } from "@/components/settings/settings-form";

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const admin = createAdminClient();
  const { data: userRow } = await admin.from("users").select("cabinet_id").eq("id", user.id).single();
  if (!userRow) redirect("/auth/login");
  const cabinetId = userRow.cabinet_id as string;

  const today = new Date().toISOString().split("T")[0];
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0];

  const [cabinetRes, patientsRes, aptsRes] = await Promise.all([
    admin.from("cabinets").select("name, type, plan").eq("id", cabinetId).single(),
    admin.from("patients").select("*", { count: "exact", head: true }).eq("cabinet_id", cabinetId),
    admin.from("appointments").select("*", { count: "exact", head: true }).eq("cabinet_id", cabinetId).gte("date", startOfMonth).lte("date", today),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold text-gray-900">Paramètres</h1>
      <SettingsForm
        cabinet={{ name: cabinetRes.data?.name ?? "", type: cabinetRes.data?.type ?? "", plan: cabinetRes.data?.plan ?? "gratuit" }}
        cabinetId={cabinetId}
        stats={{ patients: patientsRes.count ?? 0, appointmentsMonth: aptsRes.count ?? 0 }}
      />
    </div>
  );
}
