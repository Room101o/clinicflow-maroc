export type CabinetType = "general" | "dentiste" | "kine" | "autre";
export type CabinetPlan = "gratuit" | "pro";
export type UserRole = "admin" | "secretaire" | "medecin";
export type AppointmentStatus =
  | "planifie"
  | "confirme"
  | "annule"
  | "complete";
export type FactureStatus = "en_attente" | "payee" | "annulee";
export type GroupeSanguin =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-";

export interface Cabinet {
  id: string;
  name: string;
  type: CabinetType;
  plan: CabinetPlan;
  created_at: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
}

export interface User {
  id: string;
  cabinet_id: string;
  role: UserRole;
  email: string;
  created_at: string;
}

export interface Patient {
  id: string;
  cabinet_id: string;
  nom: string;
  prenom: string;
  telephone: string;
  email?: string;
  date_naissance?: string;
  groupe_sanguin?: GroupeSanguin;
  antecedents?: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  cabinet_id: string;
  patient_id: string;
  medecin_id: string;
  date: string;
  heure: string;
  duree_minutes: number;
  statut: AppointmentStatus;
  notes?: string;
  created_at: string;
  patients?: Pick<Patient, "nom" | "prenom" | "telephone">;
}

export interface Dossier {
  id: string;
  patient_id: string;
  cabinet_id: string;
  date_consultation: string;
  diagnostic?: string;
  traitement?: string;
  ordonnance?: string;
  fichiers_urls?: string[];
  created_at: string;
}

export interface Facture {
  id: string;
  cabinet_id: string;
  patient_id: string;
  appointment_id?: string;
  montant: number;
  statut: FactureStatus;
  date_emission: string;
  created_at: string;
  patients?: Pick<Patient, "nom" | "prenom">;
}

export interface SmsLog {
  id: string;
  cabinet_id: string;
  to: string;
  message: string;
  type: string;
  sent_at: string;
}

export interface Database {
  public: {
    Tables: {
      cabinets: {
        Row: Cabinet;
        Insert: Omit<Cabinet, "id" | "created_at">;
        Update: Partial<Omit<Cabinet, "id" | "created_at">>;
      };
      users: {
        Row: User;
        Insert: Omit<User, "created_at">;
        Update: Partial<Omit<User, "id" | "created_at">>;
      };
      patients: {
        Row: Patient;
        Insert: Omit<Patient, "id" | "created_at">;
        Update: Partial<Omit<Patient, "id" | "created_at">>;
      };
      appointments: {
        Row: Appointment;
        Insert: Omit<Appointment, "id" | "created_at" | "patients">;
        Update: Partial<Omit<Appointment, "id" | "created_at" | "patients">>;
      };
      dossiers: {
        Row: Dossier;
        Insert: Omit<Dossier, "id" | "created_at">;
        Update: Partial<Omit<Dossier, "id" | "created_at">>;
      };
      factures: {
        Row: Facture;
        Insert: Omit<Facture, "id" | "created_at" | "patients">;
        Update: Partial<Omit<Facture, "id" | "created_at" | "patients">>;
      };
      sms_logs: {
        Row: SmsLog;
        Insert: Omit<SmsLog, "id">;
        Update: never;
      };
    };
  };
}
