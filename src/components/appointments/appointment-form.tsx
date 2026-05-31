"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { appointmentSchema, type AppointmentInput } from "@/lib/validations/appointment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Patient { id: string; nom: string; prenom: string }

interface AppointmentFormProps {
  defaultDate?: string;
  defaultTime?: string;
  onSuccess: () => void;
}

export function AppointmentForm({ defaultDate, defaultTime, onSuccess }: AppointmentFormProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/patients")
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d)) setPatients(d); });
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentInput>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      duree_minutes: 30,
      statut: "planifie",
      date: defaultDate ?? "",
      heure: defaultTime ?? "",
    },
  });

  async function onSubmit(data: AppointmentInput) {
    setServerError(null);
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      const msg = typeof err.error === "string" ? err.error : "Impossible de créer le rendez-vous.";
      setServerError(msg);
      toast({ variant: "destructive", title: "Erreur", description: msg });
      return;
    }
    toast({ title: "Rendez-vous créé", description: "Le rendez-vous a été enregistré." });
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

      <div className="space-y-1.5">
        <Label htmlFor="patient_id">Patient</Label>
        <select
          id="patient_id"
          defaultValue=""
          onChange={(e) => setValue("patient_id", e.target.value, { shouldValidate: true })}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="" disabled>Choisir un patient</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>{p.prenom} {p.nom}</option>
          ))}
        </select>
        {errors.patient_id && <p className="text-xs text-red-600">{errors.patient_id.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" {...register("date")} />
          {errors.date && <p className="text-xs text-red-600">{errors.date.message}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="heure">Heure</Label>
          <Input id="heure" type="time" {...register("heure")} />
          {errors.heure && <p className="text-xs text-red-600">{errors.heure.message}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="duree_minutes">Duree (minutes)</Label>
        <select
          id="duree_minutes"
          defaultValue="30"
          onChange={(e) => setValue("duree_minutes", Number(e.target.value))}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {[15, 20, 30, 45, 60, 90, 120].map((d) => (
            <option key={d} value={d}>{d} min</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes (optionnel)</Label>
        <Textarea id="notes" placeholder="Motif de consultation, notes..." rows={3} {...register("notes")} />
      </div>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creation..." : "Creer le rendez-vous"}
      </Button>
    </form>
  );
}
