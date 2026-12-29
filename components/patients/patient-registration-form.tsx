"use client";

import * as React from "react";
import { RefreshCw, UserCheck } from "lucide-react";

import {
  Badge,
  Button,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  useToast,
} from "@/components/ui";
import { MOCK_TODAY_ISO } from "@/data/mock-patients";
import {
  buildPatientRecord,
  calculateAgeFromDob,
  generateUniquePatientId,
  validatePatientForm,
  type PatientFormErrors,
  type PatientFormValues,
} from "@/lib/patient-validation";
import { usePatients } from "@/components/patients/patient-store";
import type { PatientGender, PatientRecord } from "@/types/patient";

const FIELD_INPUT_IDS: Partial<Record<keyof PatientFormValues, string>> = {
  patientId: "reg-patient-id",
  fullName: "reg-full-name",
  phone: "reg-phone",
  dateOfBirth: "reg-dob",
  gender: "reg-gender",
  email: "reg-email",
  postalCode: "reg-postal",
};

export interface PatientRegistrationFormProps {
  initialPatient?: PatientRecord;
  onSuccess?: (patient: PatientRecord) => void;
  onCancel?: () => void;
}

function normalizeEmptyDash(value: string): string {
  return value === "—" ? "" : value;
}

function createInitialValues(
  patients: PatientRecord[],
  initialPatient?: PatientRecord
): PatientFormValues {
  if (initialPatient) {
    return {
      patientId: initialPatient.patientId,
      fullName: initialPatient.fullName,
      dateOfBirth: initialPatient.dateOfBirth,
      gender: initialPatient.gender,
      phone: initialPatient.phone,
      email: initialPatient.email ?? "",
      address: normalizeEmptyDash(initialPatient.address),
      city: normalizeEmptyDash(initialPatient.city),
      state: normalizeEmptyDash(initialPatient.state),
      postalCode: normalizeEmptyDash(initialPatient.postalCode),
      emergencyContact: initialPatient.emergencyContact ?? "",
    };
  }

  return {
    patientId: generateUniquePatientId(patients),
    fullName: "",
    dateOfBirth: "",
    gender: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    emergencyContact: "",
  };
}

export function PatientRegistrationForm({
  initialPatient,
  onSuccess,
  onCancel,
}: PatientRegistrationFormProps) {
  const isEditMode = Boolean(initialPatient);
  const { patients, addPatient, updatePatient } = usePatients();
  const { toast } = useToast();

  const [values, setValues] = React.useState<PatientFormValues>(() =>
    createInitialValues(patients, initialPatient)
  );
  const [errors, setErrors] = React.useState<PatientFormErrors>({});

  const calculatedAge = React.useMemo(
    () => calculateAgeFromDob(values.dateOfBirth),
    [values.dateOfBirth]
  );

  const updateField = <K extends keyof PatientFormValues>(
    field: K,
    value: PatientFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleRegenerateId = () => {
    updateField("patientId", generateUniquePatientId(patients));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validatePatientForm(
      values,
      patients,
      initialPatient?.id
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorField = (
        Object.keys(FIELD_INPUT_IDS) as (keyof PatientFormValues)[]
      ).find((key) => Boolean(validationErrors[key]));
      const targetId = firstErrorField ? FIELD_INPUT_IDS[firstErrorField] : undefined;
      if (targetId) {
        document.getElementById(targetId)?.focus();
      }
      return;
    }

    const record = buildPatientRecord(values, initialPatient);
    if (initialPatient) {
      updatePatient(initialPatient.id, record);
      toast({
        tone: "success",
        title: "Patient updated",
        description: `${record.fullName} (${record.patientId}) details updated.`,
      });
    } else {
      addPatient(record);
      toast({
        tone: "success",
        title: "Patient registered",
        description: `${record.fullName} (${record.patientId}) added to the patient directory.`,
      });
    }
    onSuccess?.(record);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Patient ID Header Strip */}
      <div className="rounded-md border border-border bg-surface-subtle/60 p-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <FormField
            label="Patient ID"
            htmlFor="reg-patient-id"
            required
            error={errors.patientId}
            hint={
              isEditMode
                ? "Unique patient identifier."
                : "Auto-generated unique mock identifier (duplicate IDs are blocked)."
            }
            className="flex-1"
          >
            <Input
              id="reg-patient-id"
              size="sm"
              value={values.patientId}
              disabled={isEditMode}
              onChange={(e) =>
                updateField("patientId", e.target.value.toUpperCase())
              }
              error={Boolean(errors.patientId)}
              className="font-mono font-medium"
            />
          </FormField>

          {!isEditMode && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRegenerateId}
              className="shrink-0"
            >
              <RefreshCw aria-hidden="true" />
              Regenerate ID
            </Button>
          )}
        </div>
      </div>

      {/* Section 1: Personal Information */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Personal Information
          </h3>
          <p className="text-xs text-muted-foreground">
            Core demographic details used for sample identification and reporting.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <FormField
            label="Full Name"
            htmlFor="reg-full-name"
            required
            error={errors.fullName}
          >
            <Input
              id="reg-full-name"
              autoFocus
              autoComplete="name"
              placeholder="e.g. Anjali Deshmukh"
              value={values.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              error={Boolean(errors.fullName)}
            />
          </FormField>

          <FormField
            label="Phone Number"
            htmlFor="reg-phone"
            required
            error={errors.phone}
          >
            <Input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+91 98450 11234"
              value={values.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              error={Boolean(errors.phone)}
              className="tabular-nums"
            />
          </FormField>

          <FormField
            label="Date of Birth"
            htmlFor="reg-dob"
            required
            error={errors.dateOfBirth}
            hint={
              calculatedAge !== null
                ? undefined
                : "Age is calculated automatically from date of birth."
            }
          >
            <div className="flex items-center gap-2">
              <Input
                id="reg-dob"
                type="date"
                max={MOCK_TODAY_ISO}
                value={values.dateOfBirth}
                onChange={(e) => updateField("dateOfBirth", e.target.value)}
                error={Boolean(errors.dateOfBirth)}
                className="flex-1 tabular-nums"
              />
              {calculatedAge !== null && (
                <Badge
                  variant="primary"
                  size="md"
                  className="shrink-0 tabular-nums"
                >
                  {calculatedAge} yrs
                </Badge>
              )}
            </div>
          </FormField>

          <FormField
            label="Gender"
            htmlFor="reg-gender"
            required
            error={errors.gender}
          >
            <Select
              value={values.gender}
              onValueChange={(val) =>
                updateField("gender", val as PatientGender)
              }
            >
              <SelectTrigger
                id="reg-gender"
                error={Boolean(errors.gender)}
                aria-label="Gender"
              >
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Female">Female</SelectItem>
                <SelectItem value="Male">Male</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </FormField>
        </div>
      </div>

      <Separator />

      {/* Section 2: Additional Information */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Additional Information
          </h3>
          <p className="text-xs text-muted-foreground">
            Contact details and residential address for report dispatch.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <FormField
            label="Email (optional)"
            htmlFor="reg-email"
            error={errors.email}
          >
            <Input
              id="reg-email"
              type="email"
              autoComplete="email"
              placeholder="patient@example.com"
              value={values.email}
              onChange={(e) => updateField("email", e.target.value)}
              error={Boolean(errors.email)}
            />
          </FormField>

          <FormField
            label="Emergency Contact (optional)"
            htmlFor="reg-emergency"
          >
            <Input
              id="reg-emergency"
              placeholder="Contact name & phone"
              value={values.emergencyContact}
              onChange={(e) => updateField("emergencyContact", e.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Address" htmlFor="reg-address">
          <Input
            id="reg-address"
            autoComplete="street-address"
            placeholder="Street, apartment, or locality"
            value={values.address}
            onChange={(e) => updateField("address", e.target.value)}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <FormField label="City" htmlFor="reg-city">
            <Input
              id="reg-city"
              autoComplete="address-level2"
              placeholder="e.g. Bengaluru"
              value={values.city}
              onChange={(e) => updateField("city", e.target.value)}
            />
          </FormField>

          <FormField label="State" htmlFor="reg-state">
            <Input
              id="reg-state"
              autoComplete="address-level1"
              placeholder="e.g. Karnataka"
              value={values.state}
              onChange={(e) => updateField("state", e.target.value)}
            />
          </FormField>

          <FormField
            label="Postal Code"
            htmlFor="reg-postal"
            error={errors.postalCode}
          >
            <Input
              id="reg-postal"
              autoComplete="postal-code"
              placeholder="e.g. 560038"
              value={values.postalCode}
              onChange={(e) => updateField("postalCode", e.target.value)}
              error={Boolean(errors.postalCode)}
              className="tabular-nums"
            />
          </FormField>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-2 border-t border-border-subtle pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          <UserCheck aria-hidden="true" />
          {isEditMode ? "Save Changes" : "Save Patient"}
        </Button>
      </div>
    </form>
  );
}
