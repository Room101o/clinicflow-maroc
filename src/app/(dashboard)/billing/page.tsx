import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { BillingTable } from "@/components/billing/billing-table";

export default async function BillingPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  const admin = createAdminClient();
  const { data: userRow } = await admin.from("users").select("cabinet_id").eq("id", user.id).single();
  if (!userRow) redirect("/auth/login");

  const { data: cabinet } = await admin
    .from("cabinets")
    .select("name, plan")
    .eq("id", userRow.cabinet_id as string)
    .single();

  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold text-gray-900">Facturation</h1>
      <BillingTable cabinetName={cabinet?.name ?? "Cabinet"} />
    </div>
  );
}
