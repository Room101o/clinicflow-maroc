import { createAdminClient } from "@/lib/supabase/admin";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export async function PatientProfile({ patientId }: { patientId: string }) {
  const admin = createAdminClient();
  const [{ data: patient }, { data: dossiers }, { data: appointments }] = await Promise.all([
    admin.from("patients").select("*").eq("id", patientId).single(),
    admin.from("dossiers").select("*").eq("patient_id", patientId).order("date_consultation", { ascending: false }),
    admin.from("appointments").select("*").eq("patient_id", patientId).order("date", { ascending: false }).limit(10),
  ]);

  if (!patient) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">{patient.prenom} {patient.nom}</h1>
          <p className="text-gray-500">
            {patient.telephone}{patient.email ? ` - ${patient.email}` : ""}
          </p>
        </div>
        {patient.groupe_sanguin && (
          <Badge className="text-base px-3 py-1">{patient.groupe_sanguin}</Badge>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Informations</CardTitle></CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Date de naissance</span>
              <span>{patient.date_naissance ? formatDate(patient.date_naissance) : "Non renseignee"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Groupe sanguin</span>
              <span>{patient.groupe_sanguin ?? "Non renseigne"}</span>
            </div>
            {patient.antecedents && (
              <div className="pt-2">
                <p className="text-gray-500 mb-1">Antecedents</p>
                <p className="text-gray-700 whitespace-pre-wrap">{patient.antecedents}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Derniers rendez-vous</CardTitle></CardHeader>
          <CardContent>
            {!appointments || appointments.length === 0 ? (
              <p className="text-sm text-gray-500">Aucun rendez-vous.</p>
            ) : (
              <div className="space-y-2">
                {appointments.map((a) => (
                  <div key={a.id} className="flex justify-between text-sm border-b pb-2 last:border-0">
                    <span>{formatDate(a.date)} a {a.heure.slice(0, 5)}</span>
                    <Badge variant="outline">{a.statut}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Dossier medical</CardTitle></CardHeader>
        <CardContent>
          {!dossiers || dossiers.length === 0 ? (
            <p className="text-sm text-gray-500">Aucune consultation enregistree.</p>
          ) : (
            <div className="space-y-4">
              {dossiers.map((d) => (
                <div key={d.id} className="border rounded-lg p-4 space-y-2">
                  <div className="font-medium">{formatDate(d.date_consultation)}</div>
                  {d.diagnostic && (
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Diagnostic</span>
                      <p className="text-sm">{d.diagnostic}</p>
                    </div>
                  )}
                  {d.traitement && (
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Traitement</span>
                      <p className="text-sm">{d.traitement}</p>
                    </div>
                  )}
                  {d.ordonnance && (
                    <div>
                      <span className="text-xs text-gray-500 uppercase">Ordonnance</span>
                      <p className="text-sm whitespace-pre-wrap">{d.ordonnance}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
