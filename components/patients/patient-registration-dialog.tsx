"use client";

import * as React from "react";

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import { PatientRegistrationForm } from "@/components/patients/patient-registration-form";
import type { PatientRecord } from "@/types/patient";

export interface PatientRegistrationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialPatient?: PatientRecord;
  onRegistered?: (patient: PatientRecord) => void;
}

export function PatientRegistrationDialog({
  open,
  onOpenChange,
  initialPatient,
  onRegistered,
}: PatientRegistrationDialogProps) {
  const isEditMode = Boolean(initialPatient);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>
            {isEditMode
              ? `Edit Patient · ${initialPatient?.patientId}`
              : "Register New Patient"}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? "Update demographic and contact information in the local directory (mock data)."
              : "Enter patient identification and contact details to add them to the local directory (mock data)."}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {open && (
            <PatientRegistrationForm
              initialPatient={initialPatient}
              onCancel={() => onOpenChange(false)}
              onSuccess={(patient) => {
                onOpenChange(false);
                onRegistered?.(patient);
              }}
            />
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
