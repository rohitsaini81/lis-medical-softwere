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
  onRegistered?: (patient: PatientRecord) => void;
}

export function PatientRegistrationDialog({
  open,
  onOpenChange,
  onRegistered,
}: PatientRegistrationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Register New Patient</DialogTitle>
          <DialogDescription>
            Enter patient identification and contact details to add them to the local directory (mock data).
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {open && (
            <PatientRegistrationForm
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
