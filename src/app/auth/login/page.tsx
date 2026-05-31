import { Stethoscope } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="flex justify-center mb-2">
            <Stethoscope className="h-10 w-10 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Se connecter</h1>
          <p className="text-sm text-gray-500 mt-1">Acces a votre espace cabinet</p>
        </div>
        <div className="bg-white rounded-2xl shadow-sm border p-8">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
