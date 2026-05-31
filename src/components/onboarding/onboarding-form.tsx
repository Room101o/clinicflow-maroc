"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Stethoscope, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const CABINET_TYPES = [
  { value: "generaliste", label: "Medecin generaliste" },
  { value: "dentiste", label: "Dentiste" },
  { value: "kine", label: "Kinesitherapeute" },
  { value: "pediatre", label: "Pediatre" },
  { value: "gyneco", label: "Gynecologue" },
  { value: "ophtalmo", label: "Ophtalmologue" },
  { value: "dermato", label: "Dermatologue" },
  { value: "autre", label: "Autre" },
];

interface OnboardingFormProps {
  userId: string;
  email: string;
}

export function OnboardingForm({ userId, email }: OnboardingFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const form = e.currentTarget;
    const cabinetName = (form.elements.namedItem("cabinetName") as HTMLInputElement).value.trim();
    const cabinetType = (form.elements.namedItem("cabinetType") as HTMLSelectElement).value;

    if (!cabinetType) {
      setError("Veuillez choisir un type de cabinet.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cabinetName, cabinetType, userId, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur lors de la configuration.");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
    } catch {
      setError("Erreur reseau.");
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-2">
          <Stethoscope className="h-10 w-10 text-blue-600" />
        </div>
        <CardTitle className="text-2xl">Configurer votre cabinet</CardTitle>
        <CardDescription>Quelques informations pour personnaliser votre espace</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="cabinetName">Nom du cabinet</Label>
            <Input id="cabinetName" name="cabinetName" placeholder="Cabinet Dr. Alaoui" required disabled={loading} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cabinetType">Type de cabinet</Label>
            <select
              id="cabinetType"
              name="cabinetType"
              required
              disabled={loading}
              defaultValue=""
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="" disabled>Choisir un type</option>
              {CABINET_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Configuration..." : "Configurer mon cabinet"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
