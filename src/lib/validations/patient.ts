import { z } from "zod";

export const patientSchema = z.object({
  nom: z.string().min(2).max(100),
  prenom: z.string().min(2).max(100),
  telephone: z
    .string()
    .regex(/^(\+212|0)[5-7]\d{8}$/, "Numéro de téléphone marocain invalide"),
  email: z.string().email().optional().or(z.literal("")).transform(v => v === "" ? undefined : v),
  date_naissance: z.string().optional().or(z.literal("")).transform(v => v === "" ? undefined : v),
  groupe_sanguin: z
    .enum(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .optional(),
  antecedents: z.string().max(2000).optional().or(z.literal("")).transform(v => v === "" ? undefined : v),
});

export type PatientInput = z.infer<typeof patientSchema>;
