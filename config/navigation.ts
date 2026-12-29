import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  FlaskConical,
  LayoutDashboard,
  Package,
  Receipt,
  ScanBarcode,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingCart,
  TestTube2,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";

import type { BreadcrumbEntry } from "@/components/ui";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  phaseLabel?: string;
  description?: string;
}

export interface NavGroup {
  id: string;
  label: string;
  defaultOpen?: boolean;
  items: NavItem[];
}

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    id: "overview",
    label: "Overview",
    defaultOpen: true,
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/",
        icon: LayoutDashboard,
        phaseLabel: "Phase 3",
        description: "Daily operational overview, work queues, and clinical alerts.",
      },
    ],
  },
  {
    id: "people",
    label: "People",
    defaultOpen: true,
    items: [
      {
        id: "patients",
        label: "Patients",
        href: "/patients",
        icon: Users,
        phaseLabel: "Phase 4",
        description: "Patient directory, quick registration, and clinical history.",
      },
    ],
  },
  {
    id: "laboratory",
    label: "Laboratory",
    defaultOpen: true,
    items: [
      {
        id: "test-orders",
        label: "Test Orders",
        href: "/laboratory/test-orders",
        icon: ClipboardList,
        phaseLabel: "Phase 5",
        description: "Create and manage patient test requisitions and panels.",
      },
      {
        id: "sample-collection",
        label: "Sample Collection",
        href: "/laboratory/sample-collection",
        icon: TestTube2,
        phaseLabel: "Phase 5",
        description: "Phlebotomy queue, container selection, and barcode printing.",
      },
      {
        id: "barcode-management",
        label: "Barcode Management",
        href: "/laboratory/barcodes",
        icon: ScanBarcode,
        phaseLabel: "Phase 5",
        description: "Generate specimen barcodes and manage printable labels.",
      },
      {
        id: "sample-tracking",
        label: "Sample Tracking",
        href: "/laboratory/sample-tracking",
        icon: ScanBarcode,
        phaseLabel: "Phase 5",
        description: "Chain-of-custody scanning and sample processing statuses.",
      },
      {
        id: "test-catalogue",
        label: "Test Catalogue",
        href: "/laboratory/test-catalogue",
        icon: FlaskConical,
        phaseLabel: "Phase 5",
        description: "Diagnostic test definitions, specimen rules, and reference ranges.",
      },
    ],
  },
  {
    id: "results",
    label: "Results",
    defaultOpen: true,
    items: [
      {
        id: "pending-results",
        label: "Pending Results",
        href: "/results/pending",
        icon: Clock,
        badge: "14",
        phaseLabel: "Phase 6",
        description: "Manual result entry and incoming analyzer readings.",
      },
      {
        id: "verification",
        label: "Verification",
        href: "/results/verification",
        icon: ClipboardCheck,
        badge: "6",
        phaseLabel: "Phase 6",
        description: "Pathologist review, delta checks, and critical value sign-off.",
      },
      {
        id: "approved-results",
        label: "Approved Results",
        href: "/results/approved",
        icon: CheckCircle2,
        phaseLabel: "Phase 6",
        description: "Signed clinical results and amendment history.",
      },
    ],
  },
  {
    id: "reports",
    label: "Reports",
    defaultOpen: true,
    items: [
      {
        id: "all-reports",
        label: "All Reports",
        href: "/reports",
        icon: FileCheck2,
        phaseLabel: "Phase 7",
        description: "Preview, print, and deliver finalized medical reports.",
      },
      {
        id: "report-templates",
        label: "Report Templates",
        href: "/reports/templates",
        icon: FileSpreadsheet,
        phaseLabel: "Phase 7",
        description: "Configure laboratory branding, headers, and PDF layouts.",
      },
    ],
  },
  {
    id: "inventory",
    label: "Inventory",
    defaultOpen: false,
    items: [
      {
        id: "stock-overview",
        label: "Stock Overview",
        href: "/inventory",
        icon: Boxes,
        phaseLabel: "Phase 8",
        description: "Laboratory consumables, reagents, and reorder thresholds.",
      },
      {
        id: "products-reagents",
        label: "Products & Reagents",
        href: "/inventory/products",
        icon: Package,
        phaseLabel: "Phase 8",
        description: "Catalog of diagnostic kits, reagents, and collection supplies.",
      },
      {
        id: "purchases",
        label: "Purchases",
        href: "/inventory/purchases",
        icon: ShoppingCart,
        phaseLabel: "Phase 8",
        description: "Purchase orders and goods received notes.",
      },
      {
        id: "suppliers",
        label: "Suppliers",
        href: "/inventory/suppliers",
        icon: Truck,
        phaseLabel: "Phase 8",
        description: "Authorized reagent vendors and distributor contacts.",
      },
      {
        id: "expiry-tracking",
        label: "Expiry Tracking",
        href: "/inventory/expiry",
        icon: CalendarClock,
        badge: "3",
        phaseLabel: "Phase 8",
        description: "Lot-level shelf life monitoring and near-expiry alerts.",
      },
    ],
  },
  {
    id: "finance",
    label: "Finance",
    defaultOpen: false,
    items: [
      {
        id: "billing",
        label: "Billing",
        href: "/billing",
        icon: Receipt,
        phaseLabel: "Phase 9",
        description: "Patient invoices, test pricing, and discount management.",
      },
      {
        id: "payments",
        label: "Payments",
        href: "/billing/payments",
        icon: CreditCard,
        phaseLabel: "Phase 9",
        description: "Recorded collections, receipts, and payment modes.",
      },
      {
        id: "outstanding-balances",
        label: "Outstanding Balances",
        href: "/billing/outstanding",
        icon: Wallet,
        phaseLabel: "Phase 9",
        description: "Unpaid invoices and corporate credit account dues.",
      },
    ],
  },
  {
    id: "management",
    label: "Management",
    defaultOpen: false,
    items: [
      {
        id: "analytics",
        label: "Analytics",
        href: "/analytics",
        icon: BarChart3,
        phaseLabel: "Phase 3 / 9",
        description: "Turnaround time metrics, test volume, and revenue insights.",
      },
      {
        id: "employees",
        label: "Employees",
        href: "/administration/employees",
        icon: UserCog,
        phaseLabel: "Phase 10",
        description: "Laboratory staff directory, credentials, and shifts.",
      },
      {
        id: "roles-permissions",
        label: "Roles & Permissions",
        href: "/administration/roles",
        icon: ShieldCheck,
        phaseLabel: "Phase 10",
        description: "Role-based access controls for technicians and pathologists.",
      },
      {
        id: "laboratory-settings",
        label: "Laboratory Settings",
        href: "/administration/settings",
        icon: Settings,
        phaseLabel: "Phase 10",
        description: "Facility details, accreditation IDs, and analyzer setup.",
      },
      {
        id: "audit-logs",
        label: "Audit Logs",
        href: "/administration/audit-logs",
        icon: ScrollText,
        phaseLabel: "Phase 10",
        description: "Immutable activity trail for result edits and system changes.",
      },
    ],
  },
];

export interface LaboratoryBranch {
  id: string;
  name: string;
  code: string;
  city: string;
  accreditation: string;
}

export const MOCK_LABORATORIES: LaboratoryBranch[] = [
  {
    id: "lab-main",
    name: "Apex Diagnostics · Central Lab",
    code: "MAIN-01",
    city: "Bengaluru",
    accreditation: "NABL · ISO 15189",
  },
  {
    id: "lab-north",
    name: "Apex Diagnostics · North Hub",
    code: "HUB-02",
    city: "Bengaluru",
    accreditation: "Collection & STAT Lab",
  },
  {
    id: "lab-south",
    name: "Apex Pathology · Specialty Wing",
    code: "SPEC-03",
    city: "Mysuru",
    accreditation: "Molecular & Histopathology",
  },
];

export interface ShellNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  tone: "danger" | "warning" | "info" | "success";
  unread: boolean;
  href?: string;
}

export const MOCK_NOTIFICATIONS: ShellNotification[] = [
  {
    id: "notif-1",
    title: "Critical Potassium Result (6.4 mmol/L)",
    description: "Sample LAB-2026-0418 requires pathologist verification.",
    timestamp: "4m ago",
    tone: "danger",
    unread: true,
    href: "/results/verification",
  },
  {
    id: "notif-2",
    title: "Reagent Lot Expiring in 5 Days",
    description: "HbA1c Calibrator Kit (Lot #CAL-902) is below safety window.",
    timestamp: "28m ago",
    tone: "warning",
    unread: true,
    href: "/inventory/expiry",
  },
  {
    id: "notif-3",
    title: "Cobas c 311 Analyzer Synced",
    description: "18 biochemistry results imported into Pending Results.",
    timestamp: "1h ago",
    tone: "info",
    unread: false,
    href: "/results/pending",
  },
];

export const MOCK_CURRENT_USER = {
  name: "Dr. Kavita Rao",
  initials: "KR",
  role: "Chief Pathologist",
  email: "k.rao@apexdiagnostics.example",
  registrationId: "MC-48210",
};

export interface MockQuickSearchRecord {
  id: string;
  category: "Patient" | "Sample" | "Test" | "Page";
  title: string;
  subtitle: string;
  href: string;
}

export const MOCK_QUICK_SEARCH_RECORDS: MockQuickSearchRecord[] = [
  {
    id: "qs-1",
    category: "Sample",
    title: "LAB-2026-0418 · Aarav Sharma",
    subtitle: "CBC (STAT) · Pending Verification",
    href: "/results/verification",
  },
  {
    id: "qs-2",
    category: "Patient",
    title: "Meera Nair · MRN-88419",
    subtitle: "32Y / F · Comprehensive Metabolic Panel",
    href: "/patients",
  },
  {
    id: "qs-3",
    category: "Test",
    title: "HbA1c + Fasting Glucose (BIO-104)",
    subtitle: "Biochemistry · EDTA + Fluoride",
    href: "/laboratory/test-catalogue",
  },
  {
    id: "qs-4",
    category: "Sample",
    title: "LAB-2026-0421 · Priya Menon",
    subtitle: "Blood Culture & Sensitivity · Microbiology",
    href: "/laboratory/sample-tracking",
  },
];

/**
 * Finds the matching navigation group and item for a given pathname.
 */
export function findNavMatch(pathname: string): {
  group: NavGroup | null;
  item: NavItem | null;
} {
  for (const group of NAVIGATION_GROUPS) {
    for (const item of group.items) {
      if (item.href === "/" && pathname === "/") {
        return { group, item };
      }
      if (item.href !== "/" && (pathname === item.href || pathname.startsWith(`${item.href}/`))) {
        return { group, item };
      }
    }
  }
  return { group: null, item: null };
}

/**
 * Builds header breadcrumbs from the current route.
 */
export function buildBreadcrumbsForPath(pathname: string): BreadcrumbEntry[] {
  const { group, item } = findNavMatch(pathname);
  if (!item) {
    return [{ label: "Dashboard", href: "/" }];
  }
  if (item.href === "/") {
    return [{ label: "Overview" }, { label: "Dashboard" }];
  }
  if (!group) {
    return [{ label: "Dashboard", href: "/" }, { label: item.label }];
  }
  return [
    { label: "Dashboard", href: "/" },
    { label: group.label },
    { label: item.label },
  ];
}
