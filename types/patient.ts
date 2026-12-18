export type PatientGender = "Female" | "Male" | "Other";

export type RegistrationDateFilter = "all" | "today" | "7d" | "30d";

export type PatientStatus = "Active" | "New";

export interface PatientRecord {
  id: string;
  patientId: string;
  fullName: string;
  dateOfBirth: string; // ISO YYYY-MM-DD
  age: number;
  gender: PatientGender;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  emergencyContact?: string;
  registrationDate: string; // ISO YYYY-MM-DD
  lastVisit: string | null; // ISO YYYY-MM-DD
  totalVisits: number;
  totalTests: number;
}

export type OrderSampleStatus = "Pending" | "Collected" | "Processing" | "Completed";
export type OrderResultStatus = "Pending" | "Entered" | "Verified";
export type OrderReportStatus = "Pending" | "Ready" | "Dispatched";

export interface PatientTestOrder {
  id: string;
  orderId: string;
  testName: string;
  department: string;
  orderDate: string; // ISO YYYY-MM-DD
  sampleType: string;
  sampleStatus: OrderSampleStatus;
  resultStatus: OrderResultStatus;
  reportStatus: OrderReportStatus;
  orderedBy: string;
}

export interface PatientReportSummary {
  id: string;
  reportId: string;
  orderId: string;
  testName: string;
  reportDate: string; // ISO YYYY-MM-DD
  status: "Ready" | "Dispatched" | "Pending Sign-off";
  verifiedBy: string;
}

export type InvoicePaymentStatus = "Paid" | "Partial" | "Unpaid";

export interface PatientInvoice {
  id: string;
  invoiceId: string;
  date: string; // ISO YYYY-MM-DD
  description: string;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: InvoicePaymentStatus;
}

export interface PatientActivityEntry {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  tone: "info" | "success" | "warning" | "neutral";
}

export interface PatientProfileDetails {
  orders: PatientTestOrder[];
  reports: PatientReportSummary[];
  invoices: PatientInvoice[];
  activities: PatientActivityEntry[];
}
