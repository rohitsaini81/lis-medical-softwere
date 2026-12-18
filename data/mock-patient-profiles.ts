import type {
  PatientActivityEntry,
  PatientInvoice,
  PatientProfileDetails,
  PatientRecord,
  PatientReportSummary,
  PatientTestOrder,
} from "@/types/patient";

const PROFILE_HISTORY_BY_PATIENT_ID: Record<string, PatientProfileDetails> = {
  "PAT-88412": {
    orders: [
      {
        id: "ord-101",
        orderId: "ORD-2026-4108",
        testName: "Complete Blood Count (CBC)",
        department: "Hematology",
        orderDate: "2026-12-18",
        sampleType: "EDTA Whole Blood",
        sampleStatus: "Processing",
        resultStatus: "Entered",
        reportStatus: "Pending",
        orderedBy: "Dr. S. Raghavan",
      },
      {
        id: "ord-102",
        orderId: "ORD-2026-3890",
        testName: "Lipid Profile",
        department: "Biochemistry",
        orderDate: "2026-11-24",
        sampleType: "Serum (Fasting)",
        sampleStatus: "Completed",
        resultStatus: "Verified",
        reportStatus: "Dispatched",
        orderedBy: "Dr. S. Raghavan",
      },
      {
        id: "ord-103",
        orderId: "ORD-2026-3512",
        testName: "Liver Function Test (LFT)",
        department: "Biochemistry",
        orderDate: "2026-10-12",
        sampleType: "Serum (SST)",
        sampleStatus: "Completed",
        resultStatus: "Verified",
        reportStatus: "Dispatched",
        orderedBy: "Dr. M. Hegde",
      },
    ],
    reports: [
      {
        id: "rep-101",
        reportId: "RPT-2026-0914",
        orderId: "ORD-2026-4108",
        testName: "Complete Blood Count (CBC)",
        reportDate: "2026-12-18",
        status: "Pending Sign-off",
        verifiedBy: "Awaiting Pathologist Review",
      },
      {
        id: "rep-102",
        reportId: "RPT-2026-0741",
        orderId: "ORD-2026-3890",
        testName: "Lipid Profile",
        reportDate: "2026-11-24",
        status: "Dispatched",
        verifiedBy: "Dr. Kavita Rao, MD",
      },
      {
        id: "rep-103",
        reportId: "RPT-2026-0599",
        orderId: "ORD-2026-3512",
        testName: "Liver Function Test (LFT)",
        reportDate: "2026-10-12",
        status: "Dispatched",
        verifiedBy: "Dr. Arvind Kulkarni, MD",
      },
    ],
    invoices: [
      {
        id: "inv-101",
        invoiceId: "INV-2026-1182",
        date: "2026-12-18",
        description: "Complete Blood Count (CBC) · STAT",
        totalAmount: 850,
        paidAmount: 450,
        outstandingAmount: 400,
        status: "Partial",
      },
      {
        id: "inv-102",
        invoiceId: "INV-2026-0944",
        date: "2026-11-24",
        description: "Lipid Profile Panel",
        totalAmount: 1200,
        paidAmount: 1200,
        outstandingAmount: 0,
        status: "Paid",
      },
    ],
    activities: [
      {
        id: "act-1",
        title: "Sample LAB-2026-0418 queued for verification",
        detail: "Hematology analyzer run completed for Complete Blood Count (CBC).",
        timestamp: "18 Dec 2026 · 11:55",
        tone: "warning",
      },
      {
        id: "act-2",
        title: "Partial payment recorded (₹450)",
        detail: "Invoice INV-2026-1182 created at front desk reception.",
        timestamp: "18 Dec 2026 · 08:10",
        tone: "info",
      },
      {
        id: "act-3",
        title: "Report RPT-2026-0741 dispatched",
        detail: "Lipid Profile PDF shared via patient portal.",
        timestamp: "24 Nov 2026 · 16:20",
        tone: "success",
      },
    ],
  },
  "PAT-88419": {
    orders: [
      {
        id: "ord-201",
        orderId: "ORD-2026-4111",
        testName: "Comprehensive Metabolic Panel",
        department: "Biochemistry",
        orderDate: "2026-12-18",
        sampleType: "Serum (SST)",
        sampleStatus: "Collected",
        resultStatus: "Pending",
        reportStatus: "Pending",
        orderedBy: "Dr. R. Bhat",
      },
    ],
    reports: [],
    invoices: [
      {
        id: "inv-201",
        invoiceId: "INV-2026-1185",
        date: "2026-12-18",
        description: "Comprehensive Metabolic Panel",
        totalAmount: 1650,
        paidAmount: 1650,
        outstandingAmount: 0,
        status: "Paid",
      },
    ],
    activities: [
      {
        id: "act-201",
        title: "Sample collected at Bay 2",
        detail: "Serum SST tube barcoded as LAB-2026-0419.",
        timestamp: "18 Dec 2026 · 09:18",
        tone: "info",
      },
      {
        id: "act-202",
        title: "Patient registered",
        detail: "Initial registration completed at Central Lab reception.",
        timestamp: "18 Dec 2026 · 09:05",
        tone: "neutral",
      },
    ],
  },
};

function generateFallbackProfileData(patient: PatientRecord): PatientProfileDetails {
  if (patient.totalVisits === 0 && patient.totalTests === 0) {
    return {
      orders: [],
      reports: [],
      invoices: [],
      activities: [
        {
          id: `act-reg-${patient.id}`,
          title: "Patient registered in LabFlow",
          detail: `Assigned ID ${patient.patientId} on ${patient.registrationDate}.`,
          timestamp: patient.registrationDate,
          tone: "info",
        },
      ],
    };
  }

  const visitDate = patient.lastVisit ?? patient.registrationDate;
  const suffix = patient.patientId.replace(/\D/g, "").slice(-4) || "4000";

  const orders: PatientTestOrder[] = [
    {
      id: `ord-${patient.id}-1`,
      orderId: `ORD-2026-${suffix}`,
      testName: "HbA1c + Fasting Glucose",
      department: "Biochemistry",
      orderDate: visitDate,
      sampleType: "EDTA Whole Blood",
      sampleStatus: "Completed",
      resultStatus: "Verified",
      reportStatus: "Ready",
      orderedBy: "Dr. Kavita Rao",
    },
    ...(patient.totalTests > 2
      ? [
          {
            id: `ord-${patient.id}-2`,
            orderId: `ORD-2026-${Number(suffix) - 120}`,
            testName: "Thyroid Panel (TSH, FT3, FT4)",
            department: "Immunoassay",
            orderDate: patient.registrationDate,
            sampleType: "Serum (SST)",
            sampleStatus: "Completed" as const,
            resultStatus: "Verified" as const,
            reportStatus: "Dispatched" as const,
            orderedBy: "Dr. Arvind Kulkarni",
          },
        ]
      : []),
  ];

  const reports: PatientReportSummary[] = [
    {
      id: `rep-${patient.id}-1`,
      reportId: `RPT-2026-${suffix}`,
      orderId: orders[0].orderId,
      testName: orders[0].testName,
      reportDate: visitDate,
      status: "Ready",
      verifiedBy: "Dr. Kavita Rao, MD",
    },
  ];

  const invoices: PatientInvoice[] = [
    {
      id: `inv-${patient.id}-1`,
      invoiceId: `INV-2026-${suffix}`,
      date: visitDate,
      description: orders[0].testName,
      totalAmount: 1100,
      paidAmount: 1100,
      outstandingAmount: 0,
      status: "Paid",
    },
  ];

  const activities: PatientActivityEntry[] = [
    {
      id: `act-${patient.id}-1`,
      title: `Report ${reports[0].reportId} marked Ready`,
      detail: `${orders[0].testName} verified by ${reports[0].verifiedBy}.`,
      timestamp: visitDate,
      tone: "success",
    },
    {
      id: `act-${patient.id}-2`,
      title: `Order ${orders[0].orderId} completed`,
      detail: `${orders[0].sampleType} processed in ${orders[0].department}.`,
      timestamp: visitDate,
      tone: "info",
    },
  ];

  return { orders, reports, invoices, activities };
}

export function getMockPatientProfileDetails(
  patient: PatientRecord
): PatientProfileDetails {
  return (
    PROFILE_HISTORY_BY_PATIENT_ID[patient.patientId] ??
    generateFallbackProfileData(patient)
  );
}

export function formatCurrencyINR(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
