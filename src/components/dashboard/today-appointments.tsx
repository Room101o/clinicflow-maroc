import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTime } from "@/lib/utils";
import type { AppointmentStatus } from "@/types/database";

const statusLabels: Record<AppointmentStatus, string> = {
  planifie: "Planifié",
  confirme: "Confirmé",
  annule: "Annulé",
  complete: "Terminé",
};

const statusColors: Record<AppointmentStatus, string> = {
  planifie: "bg-blue-100 text-blue-800",
  confirme: "bg-green-100 text-green-800",
  annule: "bg-red-100 text-red-800",
  complete: "bg-gray-100 text-gray-700",
};

export async function TodayAppointments({ cabinetId }: { cabinetId: string }) {
  const today = new Date().toISOString().split("T")[0];
  const admin = createAdminClient();
  const { data: appointments } = await admin
    .from("appointments")
    .select("*, patients(nom, prenom)")
    .eq("cabinet_id", cabinetId)
    .eq("date", today)
    .order("heure", { ascending: true });

  return (
    <Card>
      <CardHeader className="pb-3 px-4 md:px-6">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base md:text-lg">Rendez-vous du jour</CardTitle>
          {appointments && appointments.length > 0 && (
            <span className="text-xs text-gray-500 font-normal">{appointments.length} RDV</span>
          )}
        </div>
      </CardHeader>
      <CardContent className="px-4 md:px-6 pb-4">
        {!appointments || appointments.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">Aucun rendez-vous aujourd'hui.</p>
        ) : (
          <div className="divide-y">
            {appointments.map((appt) => {
              const patient = appt.patients as { nom: string; prenom: string } | null;
              const statut = appt.statut as AppointmentStatus;
              return (
                <div key={appt.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  {/* Time */}
                  <div className="shrink-0 w-12 text-center">
                    <p className="text-sm font-bold text-gray-900">{formatTime(appt.heure)}</p>
                    <p className="text-xs text-gray-400">{appt.duree_minutes}min</p>
                  </div>
                  {/* Accent */}
                  <div className={`w-1 h-8 rounded-full shrink-0 ${statusColors[statut]?.includes("blue") ? "bg-blue-400" : statusColors[statut]?.includes("green") ? "bg-green-400" : statusColors[statut]?.includes("red") ? "bg-red-300" : "bg-gray-300"}`} />
                  {/* Patient */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">
                      {patient ? `${patient.prenom} ${patient.nom}` : "Patient inconnu"}
                    </p>
                  </div>
                  {/* Badge */}
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[statut]}`}>
                    {statusLabels[statut]}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
