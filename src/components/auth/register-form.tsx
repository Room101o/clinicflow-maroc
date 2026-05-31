"use client";

import { useFormState, useFormStatus } from "react-dom";
import Link from "next/link";
import { register, type AuthState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CABINET_TYPES = [
  { value: "general", label: "Médecin généraliste" },
  { value: "dentiste", label: "Dentiste" },
  { value: "kine", label: "Kinésithérapeute" },
  { value: "autre", label: "Autre spécialité" },
];

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Creation du compte..." : "Creer mon cabinet"}
    </Button>
  );
}

export function RegisterForm() {
  const [state, action] = useFormState<AuthState, FormData>(register, null);

  return (
    <form action={action} className="space-y-4">
      {state?.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="cabinetName">Nom du cabinet</Label>
        <Input
          id="cabinetName"
          name="cabinetName"
          placeholder="Cabinet Dr. Alaoui"
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="cabinetType">Type de cabinet</Label>
        <select
          id="cabinetType"
          name="cabinetType"
          required
          defaultValue=""
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="" disabled>Choisir un type</option>
          {CABINET_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="medecin@cabinet.ma"
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="password">Mot de passe</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimum 6 caracteres"
          required
        />
      </div>
      <SubmitButton />
      <p className="text-center text-sm text-gray-500">
        Deja un compte?{" "}
        <Link href="/auth/login" className="text-blue-600 hover:underline font-medium">
          Se connecter
        </Link>
      </p>
    </form>
  );
}
