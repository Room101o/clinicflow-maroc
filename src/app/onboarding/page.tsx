import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";

export default async function OnboardingPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // If cabinet already set up, go straight to dashboard
  const admin = createAdminClient();
  const { data: userRow } = await admin
    .from("users")
    .select("cabinet_id")
    .eq("id", user.id)
    .single();

  if (userRow) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <OnboardingForm userId={user.id} email={user.email ?? ""} />
    </main>
  );
}
