import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, TrendingUp, UserPlus, Users } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface KPICardsProps {
  appointmentsToday: number;
  patientsTotal: number;
  revenueMonth: number;
  newPatientsWeek: number;
}

export function KPICards({ appointmentsToday, patientsTotal, revenueMonth, newPatientsWeek }: KPICardsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 px-4 pt-4 md:px-6 md:pt-6 md:pb-2">
          <CardTitle className="text-xs md:text-sm font-medium text-gray-600">RDV aujourd'hui</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground hidden sm:block" />
        </CardHeader>
        <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
          <div className="text-2xl md:text-3xl font-bold text-gray-900">{appointmentsToday}</div>
          <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">consultations planifiées</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 px-4 pt-4 md:px-6 md:pt-6 md:pb-2">
          <CardTitle className="text-xs md:text-sm font-medium text-gray-600">Patients</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground hidden sm:block" />
        </CardHeader>
        <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
          <div className="text-2xl md:text-3xl font-bold text-gray-900">{patientsTotal}</div>
          <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">dossiers enregistrés</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 px-4 pt-4 md:px-6 md:pt-6 md:pb-2">
          <CardTitle className="text-xs md:text-sm font-medium text-gray-600">Revenus mois</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground hidden sm:block" />
        </CardHeader>
        <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
          <div className="text-lg md:text-3xl font-bold text-gray-900 truncate">{formatCurrency(revenueMonth)}</div>
          <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">factures payées</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1 px-4 pt-4 md:px-6 md:pt-6 md:pb-2">
          <CardTitle className="text-xs md:text-sm font-medium text-gray-600">Nouveaux pts.</CardTitle>
          <UserPlus className="h-4 w-4 text-muted-foreground hidden sm:block" />
        </CardHeader>
        <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
          <div className="text-2xl md:text-3xl font-bold text-gray-900">{newPatientsWeek}</div>
          <p className="text-xs text-muted-foreground mt-0.5 hidden sm:block">ces 7 derniers jours</p>
        </CardContent>
      </Card>
    </div>
  );
}
