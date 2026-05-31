import { z } from "zod";

// medecin_id is set server-side from the authenticated user — not in the client form
export const appointmentSchema = z.object({
  patient_id: z.string().uuid("Patient requis"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide"),
  heure: z.string().regex(/^\d{2}:\d{2}$/, "Heure invalide"),
  duree_minutes: z.number().int().min(5).max(480).default(30),
  statut: z.enum(["planifie", "confirme", "annule", "complete"]).default("planifie"),
  notes: z.string().max(1000).optional(),
});

export type AppointmentInput = z.infer<typeof appointmentSchema>;
