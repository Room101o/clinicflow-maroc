import { AppointmentsCalendar } from "@/components/appointments/appointments-calendar";

export default function AppointmentsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Rendez-vous</h1>
      <AppointmentsCalendar />
    </div>
  );
}
