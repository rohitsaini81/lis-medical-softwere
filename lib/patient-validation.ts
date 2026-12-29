import { MOCK_TODAY_ISO } from "@/data/mock-patients";
import type { PatientGender, PatientRecord } from "@/types/patient";

export interface PatientFormValues {
  patientId: string;
  fullName: string;
  dateOfBirth: string;
  gender: PatientGender | "";
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  emergencyContact: string;
}

export type PatientFormErrors = Partial<Record<keyof PatientFormValues, string>>;

/**
 * Generates a unique mock Patient ID (e.g. PAT-88472) that does not collide
 * with any existing PatientRecord in the store.
 */
export function generateUniquePatientId(existingPatients: PatientRecord[]): string {
  const existingIds = new Set(
    existingPatients.map((p) => p.patientId.trim().toUpperCase())
  );

  const numericMax = existingPatients.reduce((max, p) => {
    const match = /^PAT-(\d+)$/i.exec(p.patientId.trim());
    if (!match) return max;
    const num = Number.parseInt(match[1], 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 88471);

  let candidateNum = numericMax + 1;
  while (existingIds.has(`PAT-${candidateNum}`)) {
    candidateNum += 1;
  }
  return `PAT-${candidateNum}`;
}

/**
 * Calculates age in completed years from an ISO YYYY-MM-DD date of birth
 * against the reference date (defaults to MOCK_TODAY_ISO).
 * Returns null if the input is empty, invalid, or in the future.
 */
export function calculateAgeFromDob(
  dobIso: string,
  referenceIso: string = MOCK_TODAY_ISO
): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobIso)) return null;

  const [dobY, dobM, dobD] = dobIso.split("-").map(Number);
  const [refY, refM, refD] = referenceIso.split("-").map(Number);

  const dobDate = new Date(Date.UTC(dobY, dobM - 1, dobD));
  const refDate = new Date(Date.UTC(refY, refM - 1, refD));

  if (
    Number.isNaN(dobDate.getTime()) ||
    dobDate.getUTCFullYear() !== dobY ||
    dobDate.getUTCMonth() !== dobM - 1 ||
    dobDate.getUTCDate() !== dobD
  ) {
    return null;
  }

  if (dobDate.getTime() > refDate.getTime()) {
    return null;
  }

  let age = refY - dobY;
  const monthDiff = refM - dobM;
  if (monthDiff < 0 || (monthDiff === 0 && refD < dobD)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

/**
 * Validates patient registration form fields and checks duplicate Patient IDs.
 */
export function validatePatientForm(
  values: PatientFormValues,
  existingPatients: PatientRecord[],
  ignoreRecordId?: string
): PatientFormErrors {
  const errors: PatientFormErrors = {};

  const trimmedId = values.patientId.trim().toUpperCase();
  if (!trimmedId) {
    errors.patientId = "Patient ID is required.";
  } else if (!/^[A-Z0-9-]{4,20}$/.test(trimmedId)) {
    errors.patientId = "Use 4–20 letters, numbers, or hyphens (e.g. PAT-88472).";
  } else if (
    existingPatients.some(
      (p) =>
        p.id !== ignoreRecordId &&
        p.patientId.trim().toUpperCase() === trimmedId
    )
  ) {
    errors.patientId = `Patient ID ${trimmedId} already exists.`;
  }

  const trimmedName = values.fullName.trim();
  if (!trimmedName) {
    errors.fullName = "Full name is required.";
  } else if (trimmedName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  if (!values.dateOfBirth) {
    errors.dateOfBirth = "Date of birth is required to calculate age.";
  } else {
    const computedAge = calculateAgeFromDob(values.dateOfBirth);
    if (computedAge === null) {
      errors.dateOfBirth = "Enter a valid date of birth not in the future.";
    } else if (computedAge > 130) {
      errors.dateOfBirth = "Date of birth indicates an age over 130 years.";
    }
  }

  if (!values.gender) {
    errors.gender = "Please select a gender.";
  }

  const trimmedPhone = values.phone.trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, "");
  if (!trimmedPhone) {
    errors.phone = "Phone number is required.";
  } else if (
    !/^\+?[\d\s()-]{8,20}$/.test(trimmedPhone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid phone number (10–15 digits).";
  }

  const trimmedEmail = values.email.trim();
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Enter a valid email address (e.g. name@example.com).";
  }

  const trimmedPostal = values.postalCode.trim();
  if (trimmedPostal && !/^[A-Za-z0-9\s-]{4,10}$/.test(trimmedPostal)) {
    errors.postalCode = "Enter a valid postal code (4–10 characters).";
  }

  return errors;
}

/**
 * Converts validated registration values into a PatientRecord.
 */
export function buildPatientRecord(
  values: PatientFormValues,
  existingPatient?: PatientRecord
): PatientRecord {
  const age = calculateAgeFromDob(values.dateOfBirth) ?? 0;
  const normalizedId = values.patientId.trim().toUpperCase();

  return {
    id:
      existingPatient?.id ??
      `pat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    patientId: normalizedId,
    fullName: values.fullName.trim(),
    dateOfBirth: values.dateOfBirth,
    age,
    gender: values.gender as PatientGender,
    phone: values.phone.trim(),
    email: values.email.trim() || undefined,
    address: values.address.trim() || "—",
    city: values.city.trim() || "—",
    state: values.state.trim() || "—",
    postalCode: values.postalCode.trim() || "—",
    emergencyContact: values.emergencyContact.trim() || undefined,
    registrationDate: existingPatient?.registrationDate ?? MOCK_TODAY_ISO,
    lastVisit: existingPatient?.lastVisit ?? null,
    totalVisits: existingPatient?.totalVisits ?? 0,
    totalTests: existingPatient?.totalTests ?? 0,
  };
}

/**
 * Extracts 1-2 uppercase initials from a patient's full name for avatar fallbacks.
 */
export function getPatientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}
