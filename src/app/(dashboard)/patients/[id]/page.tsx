import { PatientProfile } from "@/components/patients/patient-profile";

export default function PatientDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return <PatientProfile patientId={params.id} />;
}
