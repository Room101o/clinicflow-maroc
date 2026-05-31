import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Stethoscope } from "lucide-react";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <div className="text-center space-y-6 max-w-2xl">
        <div className="flex justify-center">
          <Stethoscope className="h-14 w-14 text-blue-600" />
        </div>
        <h1 className="text-5xl font-bold text-gray-900">
          Clinic<span className="text-blue-600">Flow</span> Maroc
        </h1>
        <p className="text-xl text-gray-600">
          Gerez votre cabinet medical avec simplicite. Rendez-vous, dossiers
          patients, facturation et rappels SMS.
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/auth/register">Commencer gratuitement</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/auth/login">Se connecter</Link>
          </Button>
        </div>
        <p className="text-sm text-gray-500">
          Gratuit pour 1 medecin - Pro a 499 MAD/mois
        </p>
      </div>
    </main>
  );
}
