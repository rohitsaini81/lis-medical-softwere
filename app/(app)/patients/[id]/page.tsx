import * as React from "react";
import type { Metadata } from "next";

import { CardSkeleton, TableSkeleton } from "@/components/ui";
import { PageContainer } from "@/components/layout";
import { PatientProfileView } from "@/components/patients";
import { MOCK_PATIENTS } from "@/data/mock-patients";

interface PatientProfilePageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return MOCK_PATIENTS.map((patient) => ({
    id: patient.patientId,
  }));
}

export async function generateMetadata({
  params,
}: PatientProfilePageProps): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `${decodeURIComponent(id)} · Patient Profile — LabFlow`,
  };
}

async function PatientProfileLoader({ params }: PatientProfilePageProps) {
  const { id } = await params;
  return <PatientProfileView patientId={id} />;
}

export default function PatientProfilePage({ params }: PatientProfilePageProps) {
  return (
    <React.Suspense
      fallback={
        <PageContainer>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <CardSkeleton key={idx} />
            ))}
          </div>
          <TableSkeleton rows={4} columns={5} />
        </PageContainer>
      }
    >
      <PatientProfileLoader params={params} />
    </React.Suspense>
  );
}
