-- ClinicFlow Maroc — Supabase Schema (Supabase Auth)
-- Run in the Supabase SQL editor.
-- Disable email confirmation: Authentication > Settings > uncheck "Enable email confirmations"

create extension if not exists "uuid-ossp";

-- =====================
-- TABLES
-- =====================

create table if not exists public.cabinets (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type text not null default 'generaliste',
  plan text not null default 'gratuit' check (plan in ('gratuit', 'pro')),
  stripe_customer_id text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);

-- id references Supabase auth.users
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  cabinet_id uuid not null references public.cabinets(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'secretaire', 'medecin')),
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.patients (
  id uuid primary key default uuid_generate_v4(),
  cabinet_id uuid not null references public.cabinets(id) on delete cascade,
  nom text not null,
  prenom text not null,
  telephone text not null,
  email text,
  date_naissance date,
  groupe_sanguin text check (groupe_sanguin in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  antecedents text,
  created_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default uuid_generate_v4(),
  cabinet_id uuid not null references public.cabinets(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  medecin_id uuid not null references public.users(id) on delete cascade,
  date date not null,
  heure time not null,
  duree_minutes integer not null default 30,
  statut text not null default 'planifie' check (statut in ('planifie','confirme','annule','complete')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.dossiers (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid not null references public.patients(id) on delete cascade,
  cabinet_id uuid not null references public.cabinets(id) on delete cascade,
  date_consultation date not null default current_date,
  diagnostic text,
  traitement text,
  ordonnance text,
  fichiers_urls text[],
  created_at timestamptz not null default now()
);

create table if not exists public.factures (
  id uuid primary key default uuid_generate_v4(),
  cabinet_id uuid not null references public.cabinets(id) on delete cascade,
  patient_id uuid not null references public.patients(id) on delete cascade,
  appointment_id uuid references public.appointments(id) on delete set null,
  montant numeric(10,2) not null,
  statut text not null default 'en_attente' check (statut in ('en_attente','payee','annulee')),
  date_emission date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.sms_logs (
  id uuid primary key default uuid_generate_v4(),
  cabinet_id uuid not null references public.cabinets(id) on delete cascade,
  "to" text not null,
  message text not null,
  type text not null,
  sent_at timestamptz not null default now()
);

-- =====================
-- INDEXES
-- =====================

create index if not exists idx_users_cabinet on public.users(cabinet_id);
create index if not exists idx_patients_cabinet on public.patients(cabinet_id);
create index if not exists idx_appointments_cabinet_date on public.appointments(cabinet_id, date);
create index if not exists idx_factures_cabinet on public.factures(cabinet_id);

-- =====================
-- RLS — disabled, all queries use service role key
-- =====================

alter table public.cabinets disable row level security;
alter table public.users disable row level security;
alter table public.patients disable row level security;
alter table public.appointments disable row level security;
alter table public.dossiers disable row level security;
alter table public.factures disable row level security;
alter table public.sms_logs disable row level security;
