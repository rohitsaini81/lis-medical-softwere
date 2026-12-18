import * as React from "react";

import { AppShell } from "@/components/layout/app-shell";
import { PatientStoreProvider } from "@/components/patients/patient-store";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <PatientStoreProvider>{children}</PatientStoreProvider>
    </AppShell>
  );
}
