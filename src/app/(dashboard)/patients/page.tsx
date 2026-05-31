import { PatientsTable } from "@/components/patients/patients-table";

export default function PatientsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl md:text-2xl font-bold text-gray-900">Patients</h1>
      <PatientsTable />
    </div>
  );
}
