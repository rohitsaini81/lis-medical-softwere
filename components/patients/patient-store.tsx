"use client";

import * as React from "react";

import { MOCK_PATIENTS } from "@/data/mock-patients";
import type { PatientRecord } from "@/types/patient";

interface PatientStoreContextValue {
  patients: PatientRecord[];
  addPatient: (patient: PatientRecord) => void;
  updatePatient: (patientId: string, updated: PatientRecord) => void;
  getPatientById: (idOrPatientId: string) => PatientRecord | undefined;
}

const PatientStoreContext = React.createContext<PatientStoreContextValue | null>(
  null
);

export function PatientStoreProvider({ children }: { children: React.ReactNode }) {
  const [patients, setPatients] = React.useState<PatientRecord[]>(MOCK_PATIENTS);

  const addPatient = React.useCallback((patient: PatientRecord) => {
    setPatients((prev) => [patient, ...prev]);
  }, []);

  const updatePatient = React.useCallback(
    (idOrPatientId: string, updated: PatientRecord) => {
      setPatients((prev) =>
        prev.map((p) =>
          p.id === idOrPatientId ||
          p.patientId.toLowerCase() === idOrPatientId.toLowerCase()
            ? updated
            : p
        )
      );
    },
    []
  );

  const getPatientById = React.useCallback(
    (idOrPatientId: string) =>
      patients.find(
        (p) =>
          p.id === idOrPatientId ||
          p.patientId.toLowerCase() === idOrPatientId.toLowerCase()
      ),
    [patients]
  );

  const value = React.useMemo(
    () => ({ patients, addPatient, updatePatient, getPatientById }),
    [patients, addPatient, updatePatient, getPatientById]
  );

  return (
    <PatientStoreContext.Provider value={value}>
      {children}
    </PatientStoreContext.Provider>
  );
}

export function usePatients(): PatientStoreContextValue {
  const ctx = React.useContext(PatientStoreContext);
  if (!ctx) {
    throw new Error("usePatients must be used within a PatientStoreProvider");
  }
  return ctx;
}
