import type { StatusTone } from "@/lib/design-tokens";

export type KpiIconKey =
  | "patients"
  | "orders"
  | "samples"
  | "verification"
  | "reports"
  | "revenue";

export interface DashboardKpi {
  id: string;
  title: string;
  value: string;
  comparison: string;
  trend: "up" | "down" | "neutral";
  tone: StatusTone;
  icon: KpiIconKey;
  subtitle: string;
}

export const DASHBOARD_KPIS: DashboardKpi[] = [
  {
    id: "patients-today",
    title: "Total Patients Today",
    value: "148",
    comparison: "+12.1% vs yesterday",
    trend: "up",
    tone: "info",
    icon: "patients",
    subtitle: "34 walk-in · 114 scheduled",
  },
  {
    id: "orders-today",
    title: "Total Test Orders Today",
    value: "312",
    comparison: "+8.4% vs yesterday",
    trend: "up",
    tone: "info",
    icon: "orders",
    subtitle: "19 STAT · 293 routine",
  },
  {
    id: "samples-awaiting",
    title: "Samples Awaiting Processing",
    value: "27",
    comparison: "-4 vs yesterday",
    trend: "down",
    tone: "warning",
    icon: "samples",
    subtitle: "6 in accessioning queue",
  },
  {
    id: "results-verification",
    title: "Results Awaiting Verification",
    value: "14",
    comparison: "+3 vs yesterday",
    trend: "up",
    tone: "warning",
    icon: "verification",
    subtitle: "2 flagged for delta check",
  },
  {
    id: "reports-ready",
    title: "Reports Ready",
    value: "119",
    comparison: "+15.5% vs yesterday",
    trend: "up",
    tone: "success",
    icon: "reports",
    subtitle: "96 dispatched · 23 pending pickup",
  },
  {
    id: "today-revenue",
    title: "Today's Revenue",
    value: "₹1,42,850",
    comparison: "+9.8% vs yesterday",
    trend: "up",
    tone: "success",
    icon: "revenue",
    subtitle: "₹14,200 pending collection",
  },
];

export type ActivityRangeKey = "today" | "7d" | "30d";

export interface ActivityDataPoint {
  label: string;
  registrations: number;
  orders: number;
  samples: number;
  reports: number;
}

export interface ActivityRangeDataset {
  label: string;
  summary: {
    registrations: number;
    orders: number;
    samples: number;
    reports: number;
  };
  points: ActivityDataPoint[];
}

export const DAILY_ACTIVITY_DATASETS: Record<ActivityRangeKey, ActivityRangeDataset> = {
  today: {
    label: "Today (Hourly)",
    summary: {
      registrations: 148,
      orders: 312,
      samples: 289,
      reports: 119,
    },
    points: [
      { label: "07:00", registrations: 14, orders: 26, samples: 22, reports: 4 },
      { label: "08:00", registrations: 28, orders: 54, samples: 49, reports: 12 },
      { label: "09:00", registrations: 34, orders: 72, samples: 68, reports: 19 },
      { label: "10:00", registrations: 26, orders: 58, samples: 55, reports: 24 },
      { label: "11:00", registrations: 21, orders: 46, samples: 43, reports: 27 },
      { label: "12:00", registrations: 15, orders: 34, samples: 31, reports: 18 },
      { label: "13:00", registrations: 10, orders: 22, samples: 21, reports: 15 },
    ],
  },
  "7d": {
    label: "Last 7 Days",
    summary: {
      registrations: 984,
      orders: 2145,
      samples: 2012,
      reports: 1890,
    },
    points: [
      { label: "12 Dec", registrations: 132, orders: 288, samples: 271, reports: 254 },
      { label: "13 Dec", registrations: 141, orders: 304, samples: 286, reports: 270 },
      { label: "14 Dec", registrations: 96, orders: 210, samples: 198, reports: 189 },
      { label: "15 Dec", registrations: 154, orders: 336, samples: 318, reports: 298 },
      { label: "16 Dec", registrations: 149, orders: 324, samples: 306, reports: 289 },
      { label: "17 Dec", registrations: 164, orders: 371, samples: 344, reports: 321 },
      { label: "18 Dec", registrations: 148, orders: 312, samples: 289, reports: 269 },
    ],
  },
  "30d": {
    label: "Last 30 Days (Weekly)",
    summary: {
      registrations: 4120,
      orders: 8940,
      samples: 8510,
      reports: 8245,
    },
    points: [
      { label: "Wk 1", registrations: 980, orders: 2110, samples: 2005, reports: 1940 },
      { label: "Wk 2", registrations: 1045, orders: 2280, samples: 2170, reports: 2110 },
      { label: "Wk 3", registrations: 1012, orders: 2215, samples: 2115, reports: 2045 },
      { label: "Wk 4", registrations: 1083, orders: 2335, samples: 2220, reports: 2150 },
    ],
  },
};

export type WorkQueueStatus = "Pending" | "Processing" | "Completed";
export type WorkQueuePriority = "STAT" | "Urgent" | "Routine";

export interface WorkQueueItem {
  id: string;
  patientId: string;
  patientName: string;
  accessionId: string;
  testName: string;
  department: string;
  sampleStatus: WorkQueueStatus;
  receivedTime: string;
  priority: WorkQueuePriority;
}

export const INITIAL_WORK_QUEUE: WorkQueueItem[] = [
  {
    id: "wq-1",
    patientId: "PAT-88412",
    patientName: "Aarav Sharma",
    accessionId: "LAB-2026-0418",
    testName: "Complete Blood Count (CBC)",
    department: "Hematology",
    sampleStatus: "Pending",
    receivedTime: "08:14",
    priority: "STAT",
  },
  {
    id: "wq-2",
    patientId: "PAT-88450",
    patientName: "Siddharth Verma",
    accessionId: "LAB-2026-0424",
    testName: "D-Dimer Quantitative",
    department: "Coagulation",
    sampleStatus: "Processing",
    receivedTime: "08:42",
    priority: "STAT",
  },
  {
    id: "wq-3",
    patientId: "PAT-88431",
    patientName: "Priya Menon",
    accessionId: "LAB-2026-0421",
    testName: "Blood Culture & Sensitivity",
    department: "Microbiology",
    sampleStatus: "Processing",
    receivedTime: "09:05",
    priority: "Urgent",
  },
  {
    id: "wq-4",
    patientId: "PAT-88419",
    patientName: "Meera Nair",
    accessionId: "LAB-2026-0419",
    testName: "Comprehensive Metabolic Panel",
    department: "Biochemistry",
    sampleStatus: "Pending",
    receivedTime: "09:18",
    priority: "Routine",
  },
  {
    id: "wq-5",
    patientId: "PAT-88462",
    patientName: "Devika Krishnan",
    accessionId: "LAB-2026-0428",
    testName: "Troponin-I High Sensitivity",
    department: "Immunoassay",
    sampleStatus: "Pending",
    receivedTime: "09:36",
    priority: "Urgent",
  },
  {
    id: "wq-6",
    patientId: "PAT-88425",
    patientName: "Rohan Deshmukh",
    accessionId: "LAB-2026-0420",
    testName: "HbA1c + Fasting Glucose",
    department: "Biochemistry",
    sampleStatus: "Completed",
    receivedTime: "08:47",
    priority: "Routine",
  },
  {
    id: "wq-7",
    patientId: "PAT-88444",
    patientName: "Ananya Iyer",
    accessionId: "LAB-2026-0423",
    testName: "Thyroid Panel (TSH, FT3, FT4)",
    department: "Immunoassay",
    sampleStatus: "Completed",
    receivedTime: "09:29",
    priority: "Routine",
  },
  {
    id: "wq-8",
    patientId: "PAT-88471",
    patientName: "Karthik Subramanian",
    accessionId: "LAB-2026-0432",
    testName: "Liver Function Test (LFT)",
    department: "Biochemistry",
    sampleStatus: "Processing",
    receivedTime: "10:12",
    priority: "Routine",
  },
];

export type ReportStatus = "Ready" | "Dispatched" | "Pending Sign-off";

export interface RecentReportItem {
  reportId: string;
  patientId: string;
  patientName: string;
  testName: string;
  date: string;
  status: ReportStatus;
  verifiedBy: string;
  sampleType: string;
}

export const RECENT_REPORTS: RecentReportItem[] = [
  {
    reportId: "RPT-2026-0918",
    patientId: "PAT-88425",
    patientName: "Rohan Deshmukh",
    testName: "HbA1c + Fasting Glucose",
    date: "18 Dec 2026 · 13:40",
    status: "Ready",
    verifiedBy: "Dr. Kavita Rao, MD",
    sampleType: "EDTA Whole Blood / Fluoride Plasma",
  },
  {
    reportId: "RPT-2026-0917",
    patientId: "PAT-88444",
    patientName: "Ananya Iyer",
    testName: "Thyroid Panel (TSH, FT3, FT4)",
    date: "18 Dec 2026 · 13:15",
    status: "Dispatched",
    verifiedBy: "Dr. Kavita Rao, MD",
    sampleType: "Serum (SST)",
  },
  {
    reportId: "RPT-2026-0916",
    patientId: "PAT-88408",
    patientName: "Nikhil Joshi",
    testName: "Lipid Profile",
    date: "18 Dec 2026 · 12:48",
    status: "Dispatched",
    verifiedBy: "Dr. Arvind Kulkarni, MD",
    sampleType: "Serum (Fasting)",
  },
  {
    reportId: "RPT-2026-0915",
    patientId: "PAT-88399",
    patientName: "Shalini Gupta",
    testName: "Complete Urine Examination",
    date: "18 Dec 2026 · 12:20",
    status: "Ready",
    verifiedBy: "Dr. Arvind Kulkarni, MD",
    sampleType: "Midstream Urine",
  },
  {
    reportId: "RPT-2026-0914",
    patientId: "PAT-88412",
    patientName: "Aarav Sharma",
    testName: "Complete Blood Count (CBC)",
    date: "18 Dec 2026 · 11:55",
    status: "Pending Sign-off",
    verifiedBy: "Awaiting Pathologist Review",
    sampleType: "EDTA Whole Blood",
  },
];

export type OperationalAlertCategory = "inventory" | "expiry" | "delayed";

export interface OperationalAlert {
  id: string;
  category: OperationalAlertCategory;
  title: string;
  detail: string;
  tone: "danger" | "warning" | "info";
  timestamp: string;
}

export const INITIAL_OPERATIONAL_ALERTS: OperationalAlert[] = [
  {
    id: "alert-1",
    category: "delayed",
    title: "Delayed Sample · LAB-2026-0394",
    detail: "Urine Culture exceeded expected 180 min TAT by +42 min in Microbiology.",
    tone: "danger",
    timestamp: "12m ago",
  },
  {
    id: "alert-2",
    category: "inventory",
    title: "Low Reagent Stock · CBC Diluent 20L",
    detail: "2 packs remaining in Hematology store (reorder threshold: 5 packs).",
    tone: "warning",
    timestamp: "35m ago",
  },
  {
    id: "alert-3",
    category: "expiry",
    title: "Expiring Lot · HbA1c Calibrator Kit",
    detail: "Lot #CAL-902 expires in 5 days (23 Dec 2026).",
    tone: "warning",
    timestamp: "1h ago",
  },
  {
    id: "alert-4",
    category: "inventory",
    title: "Low Consumable · Lavender EDTA 3mL Tubes",
    detail: "180 tubes left at Phlebotomy Bay 1 (est. 1.5 days of supply).",
    tone: "info",
    timestamp: "2h ago",
  },
];

export interface AnalyzerStatusItem {
  id: string;
  name: string;
  department: string;
  status: "Online" | "Warning" | "Offline";
  lastHeartbeat: string;
  queuedRuns: number;
}

export const INITIAL_ANALYZERS: AnalyzerStatusItem[] = [
  {
    id: "an-1",
    name: "Cobas c 311",
    department: "Biochemistry",
    status: "Online",
    lastHeartbeat: "10s ago",
    queuedRuns: 9,
  },
  {
    id: "an-2",
    name: "Sysmex XN-550",
    department: "Hematology",
    status: "Online",
    lastHeartbeat: "18s ago",
    queuedRuns: 5,
  },
  {
    id: "an-3",
    name: "ACL TOP 350",
    department: "Coagulation",
    status: "Warning",
    lastHeartbeat: "4m ago",
    queuedRuns: 2,
  },
  {
    id: "an-4",
    name: "VITEK 2 Compact",
    department: "Microbiology",
    status: "Offline",
    lastHeartbeat: "24m ago",
    queuedRuns: 0,
  },
];
