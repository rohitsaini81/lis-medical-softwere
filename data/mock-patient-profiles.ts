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
        patientId: "PAT-88412",
        testName: "Complete Blood Count (CBC)",
        department: "Hematology",
        orderDate: "2026-12-18",
        sampleCollectionDate: "2026-12-18",
        sampleBarcode: "LAB-2026-0418",
        sampleType: "EDTA Whole Blood (3.0 mL)",
        collectedBy: "N. Kulkarni (Phlebotomy)",
        sampleStatus: "Processing",
        resultStatus: "Entered",
        reportStatus: "Pending",
        orderedBy: "Dr. S. Raghavan",
        orderedTests: [
          "Hemoglobin (Hb)",
          "Total Leukocyte Count (WBC)",
          "Platelet Count",
          "RBC & Hematocrit Indices",
        ],
        timestamps: {
          orderedAt: "18 Dec 2026 · 08:02",
          collectedAt: "18 Dec 2026 · 08:14",
          processedAt: "18 Dec 2026 · 10:40",
        },
      },
      {
        id: "ord-104",
        orderId: "ORD-2026-3988",
        patientId: "PAT-88412",
        testName: "Serum Electrolytes (Na+, K+, Cl-)",
        department: "Biochemistry",
        orderDate: "2026-12-09",
        sampleCollectionDate: "2026-12-09",
        sampleBarcode: "LAB-2026-0312",
        sampleType: "Serum (SST)",
        collectedBy: "R. Patil (Phlebotomy)",
        sampleNote:
          "Marked hemolysis observed after centrifugation. Recollection required for accurate potassium assay.",
        sampleStatus: "Recollection Required",
        resultStatus: "Pending",
        reportStatus: "Not Generated",
        orderedBy: "Dr. S. Raghavan",
        orderedTests: ["Sodium (Na+)", "Potassium (K+)", "Chloride (Cl-)"],
        timestamps: {
          orderedAt: "09 Dec 2026 · 09:15",
          collectedAt: "09 Dec 2026 · 09:30",
        },
      },
      {
        id: "ord-102",
        orderId: "ORD-2026-3890",
        patientId: "PAT-88412",
        testName: "Lipid Profile",
        department: "Biochemistry",
        orderDate: "2026-11-24",
        sampleCollectionDate: "2026-11-24",
        sampleBarcode: "LAB-2026-0244",
        sampleType: "Serum (Fasting)",
        collectedBy: "N. Kulkarni (Phlebotomy)",
        sampleStatus: "Completed",
        resultStatus: "Verified",
        reportStatus: "Dispatched",
        orderedBy: "Dr. S. Raghavan",
        orderedTests: [
          "Total Cholesterol",
          "Triglycerides",
          "HDL Cholesterol",
          "LDL Cholesterol (Calculated)",
        ],
        timestamps: {
          orderedAt: "24 Nov 2026 · 07:45",
          collectedAt: "24 Nov 2026 · 07:58",
          processedAt: "24 Nov 2026 · 11:20",
          verifiedAt: "24 Nov 2026 · 15:05",
          reportGeneratedAt: "24 Nov 2026 · 16:20",
        },
      },
      {
        id: "ord-105",
        orderId: "ORD-2026-3740",
        patientId: "PAT-88412",
        testName: "Vitamin D (25-OH Total)",
        department: "Immunoassay",
        orderDate: "2026-11-05",
        sampleCollectionDate: null,
        sampleType: "Serum (SST)",
        sampleNote: "Order cancelled at patient request prior to specimen collection.",
        sampleStatus: "Cancelled",
        resultStatus: "Cancelled",
        reportStatus: "Cancelled",
        orderedBy: "Dr. M. Hegde",
        orderedTests: ["25-Hydroxy Vitamin D"],
        timestamps: {
          orderedAt: "05 Nov 2026 · 11:10",
        },
      },
      {
        id: "ord-103",
        orderId: "ORD-2026-3512",
        patientId: "PAT-88412",
        testName: "Liver Function Test (LFT)",
        department: "Biochemistry",
        orderDate: "2026-10-12",
        sampleCollectionDate: "2026-10-12",
        sampleBarcode: "LAB-2026-0119",
        sampleType: "Serum (SST)",
        collectedBy: "A. Thomas (Phlebotomy)",
        sampleStatus: "Completed",
        resultStatus: "Verified",
        reportStatus: "Dispatched",
        orderedBy: "Dr. M. Hegde",
        orderedTests: [
          "Total & Direct Bilirubin",
          "SGOT (AST)",
          "SGPT (ALT)",
          "Alkaline Phosphatase",
          "Total Protein & Albumin",
        ],
        timestamps: {
          orderedAt: "12 Oct 2026 · 08:20",
          collectedAt: "12 Oct 2026 · 08:35",
          processedAt: "12 Oct 2026 · 12:15",
          verifiedAt: "12 Oct 2026 · 14:40",
          reportGeneratedAt: "12 Oct 2026 · 15:00",
        },
      },
      {
        id: "ord-106",
        orderId: "ORD-2026-3204",
        patientId: "PAT-88412",
        testName: "Thyroid Stimulating Hormone (TSH)",
        department: "Immunoassay",
        orderDate: "2026-09-15",
        sampleCollectionDate: "2026-09-15",
        sampleBarcode: "LAB-2026-0041",
        sampleType: "Serum (SST)",
        collectedBy: "N. Kulkarni (Phlebotomy)",
        sampleStatus: "Completed",
        resultStatus: "Verified",
        reportStatus: "Ready",
        orderedBy: "Dr. S. Raghavan",
        orderedTests: ["TSH (Ultrasensitive)"],
        timestamps: {
          orderedAt: "15 Sep 2026 · 09:05",
          collectedAt: "15 Sep 2026 · 09:18",
          processedAt: "15 Sep 2026 · 13:10",
          verifiedAt: "15 Sep 2026 · 16:00",
          reportGeneratedAt: "15 Sep 2026 · 16:15",
        },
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
      {
        id: "rep-104",
        reportId: "RPT-2026-0501",
        orderId: "ORD-2026-3204",
        testName: "Thyroid Stimulating Hormone (TSH)",
        reportDate: "2026-09-15",
        status: "Ready",
        verifiedBy: "Dr. Kavita Rao, MD",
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
        patientId: "PAT-88419",
        testName: "Comprehensive Metabolic Panel",
        department: "Biochemistry",
        orderDate: "2026-12-18",
        sampleCollectionDate: "2026-12-18",
        sampleBarcode: "LAB-2026-0419",
        sampleType: "Serum (SST)",
        collectedBy: "R. Patil (Phlebotomy)",
        sampleStatus: "Collected",
        resultStatus: "Pending",
        reportStatus: "Not Generated",
        orderedBy: "Dr. R. Bhat",
        orderedTests: [
          "Fasting Glucose",
          "Serum Creatinine & BUN",
          "Electrolytes (Na+, K+, Cl-)",
          "AST / ALT / Bilirubin",
        ],
        timestamps: {
          orderedAt: "18 Dec 2026 · 09:08",
          collectedAt: "18 Dec 2026 · 09:18",
        },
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
      patientId: patient.patientId,
      testName: "HbA1c + Fasting Glucose",
      department: "Biochemistry",
      orderDate: visitDate,
      sampleCollectionDate: visitDate,
      sampleBarcode: `LAB-2026-${suffix}`,
      sampleType: "EDTA Whole Blood + Fluoride Plasma",
      collectedBy: "N. Kulkarni (Phlebotomy)",
      sampleStatus: "Completed",
      resultStatus: "Verified",
      reportStatus: "Ready",
      orderedBy: "Dr. Kavita Rao",
      orderedTests: ["HbA1c (Glycated Hemoglobin)", "Fasting Plasma Glucose"],
      timestamps: {
        orderedAt: `${visitDate} · 08:15`,
        collectedAt: `${visitDate} · 08:28`,
        processedAt: `${visitDate} · 11:05`,
        verifiedAt: `${visitDate} · 13:30`,
        reportGeneratedAt: `${visitDate} · 13:40`,
      },
    },
    ...(patient.totalTests > 2
      ? [
          {
            id: `ord-${patient.id}-2`,
            orderId: `ORD-2026-${Number(suffix) - 120}`,
            patientId: patient.patientId,
            testName: "Thyroid Panel (TSH, FT3, FT4)",
            department: "Immunoassay",
            orderDate: patient.registrationDate,
            sampleCollectionDate: patient.registrationDate,
            sampleBarcode: `LAB-2026-${Number(suffix) - 120}`,
            sampleType: "Serum (SST)",
            collectedBy: "R. Patil (Phlebotomy)",
            sampleStatus: "Completed" as const,
            resultStatus: "Verified" as const,
            reportStatus: "Dispatched" as const,
            orderedBy: "Dr. Arvind Kulkarni",
            orderedTests: ["TSH", "Free T3", "Free T4"],
            timestamps: {
              orderedAt: `${patient.registrationDate} · 09:10`,
              collectedAt: `${patient.registrationDate} · 09:24`,
              processedAt: `${patient.registrationDate} · 12:30`,
              verifiedAt: `${patient.registrationDate} · 15:10`,
              reportGeneratedAt: `${patient.registrationDate} · 15:25`,
            },
          },
        ]
      : []),
    ...(patient.totalVisits > 5
      ? [
          {
            id: `ord-${patient.id}-3`,
            orderId: `ORD-2026-${Number(suffix) - 240}`,
            patientId: patient.patientId,
            testName: "Urine Culture & Sensitivity",
            department: "Microbiology",
            orderDate: patient.registrationDate,
            sampleCollectionDate: patient.registrationDate,
            sampleBarcode: `LAB-2026-${Number(suffix) - 240}`,
            sampleType: "Midstream Urine (Sterile)",
            collectedBy: "Self-collected at Bay 3",
            sampleNote: "Container seal compromised during transport; rejected at accessioning.",
            sampleStatus: "Rejected" as const,
            resultStatus: "Pending" as const,
            reportStatus: "Not Generated" as const,
            orderedBy: "Dr. M. Hegde",
            orderedTests: ["Aerobic Urine Culture", "Antimicrobial Susceptibility"],
            timestamps: {
              orderedAt: `${patient.registrationDate} · 10:05`,
              collectedAt: `${patient.registrationDate} · 10:20`,
            },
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
    ...(orders.length > 1 && orders[1].reportStatus === "Dispatched"
      ? [
          {
            id: `rep-${patient.id}-2`,
            reportId: `RPT-2026-${Number(suffix) - 120}`,
            orderId: orders[1].orderId,
            testName: orders[1].testName,
            reportDate: patient.registrationDate,
            status: "Dispatched" as const,
            verifiedBy: "Dr. Arvind Kulkarni, MD",
          },
        ]
      : []),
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
