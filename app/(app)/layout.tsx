import * as React from "react";

import { AppShell } from "@/components/layout/app-shell";
import { SpecimenStoreProvider } from "@/components/laboratory/specimen-store";
import { TestCatalogueProvider } from "@/components/laboratory/test-catalogue-store";
import { TestOrderStoreProvider } from "@/components/laboratory/test-order-store";
import { PatientStoreProvider } from "@/components/patients/patient-store";

export default function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <PatientStoreProvider>
        <TestCatalogueProvider>
          <TestOrderStoreProvider>
            <SpecimenStoreProvider>{children}</SpecimenStoreProvider>
          </TestOrderStoreProvider>
        </TestCatalogueProvider>
      </PatientStoreProvider>
    </AppShell>
  );
}
