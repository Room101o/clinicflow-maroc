import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { KPICards } from "@/components/dashboard/kpi-cards";
import { TodayAppointments } from "@/components/dashboard/today-appointments";

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const admin = createAdminClient();
  const { data: userRow } = await admin.from("users").select("cabinet_id").eq("id", user.id).single();
  if (!userRow) redirect("/auth/login");
  const cabinetId = userRow.cabinet_id as string;

  const today = new Date().toISOString().split("T")[0];
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split("T")[0];
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

  const [aptRes, patientsRes, newPtsRes, revRes] = await Promise.all([
    admin.from("appointments").select("*", { count: "exact", head: true }).eq("cabinet_id", cabinetId).eq("date", today),
    admin.from("patients").select("*", { count: "exact", head: true }).eq("cabinet_id", cabinetId),
    admin.from("patients").select("*", { count: "exact", head: true }).eq("cabinet_id", cabinetId).gte("created_at", sevenDaysAgo),
    admin.from("factures").select("montant").eq("cabinet_id", cabinetId).eq("statut", "payee").gte("date_emission", startOfMonth),
  ]);

  const totalRevenue = (revRes.data ?? []).reduce(
    (sum: number, f: { montant: unknown }) => sum + Number(f.montant),
    0
  );

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold text-gray-900">Tableau de bord</h1>
      <KPICards
        appointmentsToday={aptRes.count ?? 0}
        patientsTotal={patientsRes.count ?? 0}
        revenueMonth={totalRevenue}
        newPatientsWeek={newPtsRes.count ?? 0}
      />
      <TodayAppointments cabinetId={cabinetId} />
    </div>
  );
}
