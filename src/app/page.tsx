import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Stethoscope, Calendar, Users, FileText, CheckCircle } from "lucide-react";

const features = [
  { icon: Calendar, label: "Rendez-vous",  desc: "Calendrier hebdomadaire, ajout rapide, statuts en temps réel" },
  { icon: Users,    label: "Patients",     desc: "Dossiers complets, historique médical, recherche instantanée" },
  { icon: FileText, label: "Facturation",  desc: "Factures PDF, suivi des paiements, tableau de bord revenus" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">

      {/* ── Nav ── */}
      <header className="flex items-center justify-between px-4 sm:px-8 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <Stethoscope className="h-6 w-6 text-blue-600" />
          <span className="font-bold text-gray-900 text-lg">
            Clinic<span className="text-blue-600">Flow</span>
          </span>
        </div>
        <Link
          href="/auth/login"
          className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
        >
          Se connecter
        </Link>
      </header>

      {/* ── Hero ── */}
      <section className="flex flex-col items-center text-center px-4 sm:px-8 pt-10 pb-16 sm:pt-16 sm:pb-24 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-4 py-1.5 text-sm font-medium text-blue-700 mb-6">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
          Conçu pour les cabinets médicaux marocains
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
          Gérez votre cabinet<br className="hidden sm:block" />
          <span className="text-blue-600"> avec simplicité</span>
        </h1>

        <p className="mt-4 sm:mt-6 text-base sm:text-lg text-gray-600 max-w-xl leading-relaxed">
          Rendez-vous, dossiers patients et facturation — tout ce dont vous
          avez besoin pour votre cabinet en un seul endroit.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mt-8 w-full sm:w-auto">
          <Button asChild size="lg" className="w-full sm:w-auto text-base h-12 px-8">
            <Link href="/auth/register">Commencer gratuitement</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full sm:w-auto text-base h-12 px-8 bg-white">
            <Link href="/auth/login">Se connecter</Link>
          </Button>
        </div>

        <p className="mt-4 text-sm text-gray-500 flex items-center gap-1.5">
          <CheckCircle className="h-3.5 w-3.5 text-green-500" />
          Gratuit pour 1 médecin · Pro à 499 MAD/mois
        </p>
      </section>

      {/* ── Features ── */}
      <section className="px-4 sm:px-8 pb-16 sm:pb-24 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {features.map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-white/60 flex flex-col gap-3"
            >
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <Icon className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{label}</p>
                <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="text-center pb-8 text-xs text-gray-400 px-4">
        © {new Date().getFullYear()} ClinicFlow Maroc · Tous droits réservés
      </footer>
    </main>
  );
}
