import type { Metadata } from "next";

import { PatientListView } from "@/components/patients";

export const metadata: Metadata = {
  title: "Patients — LabFlow",
  description: "Search, filter, and manage registered diagnostic centre patients.",
};

export default function PatientsPage() {
  return <PatientListView />;
}
