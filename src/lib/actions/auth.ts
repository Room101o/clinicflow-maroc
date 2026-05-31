"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

export type AuthState = { error: string } | null;

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const registerSchema = z.object({
  cabinetName: z.string().min(2),
  cabinetType: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Email ou mot de passe invalide." };

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.message.includes("Invalid login credentials")) {
      return { error: "Email ou mot de passe incorrect." };
    }
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function register(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    cabinetName: formData.get("cabinetName"),
    cabinetType: formData.get("cabinetType"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Données invalides. Vérifiez tous les champs." };

  const admin = createAdminClient();

  // Check cabinet name uniqueness (case-insensitive) before creating anything
  const { data: existing } = await admin
    .from("cabinets")
    .select("id")
    .ilike("name", parsed.data.cabinetName)
    .maybeSingle();
  if (existing) {
    return { error: "Un cabinet avec ce nom existe déjà. Vous avez peut-être déjà un compte." };
  }

  // Create auth user — DB trigger may auto-create cabinet + user rows
  const { data: authData, error: authError } = await admin.auth.admin.createUser({
    email: parsed.data.email,
    password: parsed.data.password,
    email_confirm: true,
  });

  if (authError || !authData.user) {
    if (authError?.message.includes("already")) {
      return { error: "Un compte avec cet email existe déjà." };
    }
    return { error: authError?.message ?? "Erreur lors de la création du compte." };
  }

  // Check if DB trigger already created the user row
  const { data: existingUserRow } = await admin
    .from("users")
    .select("cabinet_id")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (existingUserRow?.cabinet_id) {
    // Trigger fired — update the trigger-created cabinet with correct name/type
    await admin
      .from("cabinets")
      .update({ name: parsed.data.cabinetName, type: parsed.data.cabinetType, plan: "gratuit" })
      .eq("id", existingUserRow.cabinet_id);
  } else {
    // No trigger — create cabinet + user manually
    const { data: cabinet, error: cabinetError } = await admin
      .from("cabinets")
      .insert({ name: parsed.data.cabinetName, type: parsed.data.cabinetType, plan: "gratuit" })
      .select()
      .single();

    if (cabinetError || !cabinet) {
      await admin.auth.admin.deleteUser(authData.user.id);
      return { error: `Erreur création cabinet: ${cabinetError?.message}` };
    }

    const { error: userError } = await admin.from("users").insert({
      id: authData.user.id,
      cabinet_id: cabinet.id,
      role: "admin",
      email: parsed.data.email,
    });

    if (userError) {
      return { error: `Erreur création profil: ${userError.message}` };
    }
  }

  // Auto sign-in
  const supabase = createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (signInError) redirect("/auth/login");

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/auth/login");
}
