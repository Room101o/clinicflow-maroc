"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { patientSchema, type PatientInput } from "@/lib/validations/patient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const GROUPES_SANGUINS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface PatientFormProps {
  onSuccess: () => void;
  defaultValues?: Partial<PatientInput>;
}

export function PatientForm({ onSuccess, defaultValues }: PatientFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PatientInput>({
    resolver: zodResolver(patientSchema),
    defaultValues,
  });

  async function onSubmit(data: PatientInput) {
    setServerError(null);
    const res = await fetch("/api/patients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      const msg = typeof err.error === "string" ? err.error : "Impossible d'enregistrer le patient.";
      setServerError(msg);
      toast({ variant: "destructive", title: "Erreur", description: msg });
      return;
    }
    toast({ title: "Patient enregistré", description: "Le dossier patient a été créé." });
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {serverError && (
        <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="prenom">Prenom *</Label>
          <Input id="prenom" {...register("prenom")} />
          {errors.prenom && <p className="text-xs text-red-600">{errors.prenom.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="nom">Nom *</Label>
          <Input id="nom" {...register("nom")} />
          {errors.nom && <p className="text-xs text-red-600">{errors.nom.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="telephone">Telephone *</Label>
        <Input
          id="telephone"
          placeholder="0612345678 ou +212612345678"
          {...register("telephone")}
        />
        {errors.telephone && <p className="text-xs text-red-600">{errors.telephone.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email (optionnel)</Label>
        <Input id="email" type="email" {...register("email")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="date_naissance">Date de naissance</Label>
          <Input id="date_naissance" type="date" {...register("date_naissance")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="groupe_sanguin">Groupe sanguin</Label>
          <select
            id="groupe_sanguin"
            defaultValue=""
            onChange={(e) => setValue("groupe_sanguin", e.target.value as PatientInput["groupe_sanguin"])}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Non renseigne</option>
            {GROUPES_SANGUINS.map((g) => (
              <option key={g} value={g}>{g}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="antecedents">Antecedents medicaux</Label>
        <Textarea
          id="antecedents"
          placeholder="Allergies, maladies chroniques, traitements en cours..."
          rows={3}
          {...register("antecedents")}
        />
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Enregistrement..." : "Enregistrer le patient"}
      </Button>
    </form>
  );
}
