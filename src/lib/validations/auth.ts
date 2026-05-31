import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(8, "Mot de passe: minimum 8 caractères"),
});

export const registerSchema = z
  .object({
    email: z.string().email("Email invalide"),
    password: z.string().min(8, "Mot de passe: minimum 8 caractères"),
    confirmPassword: z.string(),
    cabinetName: z.string().min(2, "Nom du cabinet requis"),
    cabinetType: z.enum(["general", "dentiste", "kine", "autre"]),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
