import { z } from "zod";

export const factureSchema = z.object({
  patient_id: z.string().uuid("Patient requis"),
  appointment_id: z.string().uuid().optional(),
  montant: z.number().positive("Le montant doit être positif"),
  statut: z.enum(["en_attente", "payee", "annulee"]).default("en_attente"),
  date_emission: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),
});

export type FactureInput = z.infer<typeof factureSchema>;
