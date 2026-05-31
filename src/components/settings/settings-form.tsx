"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Building2, Users, Calendar, Zap, Crown } from "lucide-react";

const CABINET_TYPES: Record<string, string> = {
  general: "Médecin généraliste",
  dentiste: "Dentiste",
  kine: "Kinésithérapeute",
  autre: "Autre spécialité",
};

const PATIENT_LIMIT = 50;

interface Props {
  cabinet: { name: string; type: string; plan: string };
  cabinetId: string;
  stats: { patients: number; appointmentsMonth: number };
}

export function SettingsForm({ cabinet, cabinetId, stats }: Props) {
  const { toast } = useToast();
  const isPro = cabinet.plan === "pro";
  const [selectedType, setSelectedType] = useState(cabinet.type);
  const [savingType, setSavingType] = useState(false);
  const typeChanged = selectedType !== cabinet.type;

  const patientPct = isPro ? 0 : Math.min((stats.patients / PATIENT_LIMIT) * 100, 100);

  async function saveType() {
    setSavingType(true);
    const res = await fetch(`/api/cabinet/${cabinetId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: selectedType }),
    });
    if (res.ok) {
      toast({ title: "Type mis à jour" });
    } else {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible de sauvegarder." });
    }
    setSavingType(false);
  }

  async function handleUpgrade() {
    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    if (res.ok) {
      const { url } = await res.json();
      window.location.href = url;
    } else {
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'accéder au paiement." });
    }
  }

  return (
    <div className="space-y-4 max-w-2xl">

      {/* Cabinet info */}
      <Card>
        <CardHeader className="pb-3 px-4 md:px-6">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-base">Cabinet</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 px-4 md:px-6 pb-4 md:pb-6">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Nom</p>
            <p className="font-semibold text-gray-900 text-lg">{cabinet.name}</p>
          </div>

          <div>
            <Label htmlFor="type" className="text-xs text-gray-500 uppercase tracking-wide">Type de cabinet</Label>
            <div className="mt-2 flex gap-2">
              <select
                id="type"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="flex-1 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {Object.entries(CABINET_TYPES).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
              {typeChanged && (
                <Button size="sm" onClick={saveType} disabled={savingType} className="shrink-0">
                  {savingType ? "..." : "Enregistrer"}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Usage stats */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-base">Utilisation</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Patients */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Patients</span>
              </div>
              <span className="text-sm text-gray-500">
                {stats.patients}{isPro ? "" : ` / ${PATIENT_LIMIT}`}
              </span>
            </div>
            {!isPro && (
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${patientPct >= 90 ? "bg-red-500" : patientPct >= 70 ? "bg-yellow-400" : "bg-blue-500"}`}
                  style={{ width: `${patientPct}%` }}
                />
              </div>
            )}
            {!isPro && patientPct >= 80 && (
              <p className="text-xs text-orange-600 mt-1">
                {patientPct >= 100 ? "Limite atteinte — passez au Pro pour continuer." : `${PATIENT_LIMIT - stats.patients} place${PATIENT_LIMIT - stats.patients > 1 ? "s" : ""} restante${PATIENT_LIMIT - stats.patients > 1 ? "s" : ""}.`}
              </p>
            )}
          </div>

          {/* Appointments this month */}
          <div className="flex items-center justify-between py-3 border-t">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">RDV ce mois</span>
            </div>
            <span className="text-sm font-semibold text-gray-900">{stats.appointmentsMonth}</span>
          </div>
        </CardContent>
      </Card>

      {/* Plan */}
      <Card className={isPro ? "border-green-200 bg-green-50/30" : ""}>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className={`h-5 w-5 ${isPro ? "text-green-600" : "text-gray-400"}`} />
              <CardTitle className="text-base">Abonnement</CardTitle>
            </div>
            <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              isPro ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-700"
            }`}>
              {isPro ? <><CheckCircle className="h-3 w-3" /> Pro</> : "Gratuit"}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {isPro ? (
            <div className="space-y-2">
              {["Patients illimités", "Factures PDF", "Support prioritaire"].map((f) => (
                <div key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                  {f}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "Patients", val: `${stats.patients} / ${PATIENT_LIMIT}`, warn: stats.patients >= PATIENT_LIMIT },
                  { label: "Factures PDF", val: "Non inclus", warn: true },
                ].map((item) => (
                  <div key={item.label} className={`rounded-lg p-3 border ${item.warn ? "bg-red-50 border-red-100" : "bg-gray-50 border-gray-100"}`}>
                    <p className="text-xs text-gray-500 mb-0.5">{item.label}</p>
                    <p className={`font-medium ${item.warn ? "text-red-700" : "text-gray-900"}`}>{item.val}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-blue-900">Passer au Plan Pro</p>
                    <p className="text-sm text-blue-700 mt-0.5">Patients illimités · Factures PDF</p>
                    <p className="text-xs text-blue-600 mt-1">499 MAD / mois · Sans engagement</p>
                  </div>
                  <Button onClick={handleUpgrade} className="shrink-0 bg-blue-600 hover:bg-blue-700">
                    Passer au Pro
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
