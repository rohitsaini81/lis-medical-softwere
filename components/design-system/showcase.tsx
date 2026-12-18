"use client";

import * as React from "react";
import {
  AlertTriangle,
  Barcode,
  Check,
  Copy,
  Download,
  Eye,
  FileText,
  FlaskConical,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardSkeleton,
  Checkbox,
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  EmptyState,
  FormField,
  Input,
  Pagination,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  SortableTableHead,
  Spinner,
  StatusIndicator,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
  type SortDirection,
} from "@/components/ui";
import type { TableDensity } from "@/lib/design-tokens";

interface MockSampleRow {
  accessionId: string;
  patientName: string;
  mrn: string;
  panel: string;
  department: string;
  priority: "STAT" | "Urgent" | "Routine";
  status: "Verified" | "Pending Review" | "Processing" | "Critical" | "Rejected";
  collectedAt: string;
}

const MOCK_SAMPLES: MockSampleRow[] = [
  {
    accessionId: "LAB-2026-0418",
    patientName: "Aarav Sharma",
    mrn: "MRN-88412",
    panel: "Complete Blood Count (CBC)",
    department: "Hematology",
    priority: "STAT",
    status: "Critical",
    collectedAt: "08:14",
  },
  {
    accessionId: "LAB-2026-0419",
    patientName: "Meera Nair",
    mrn: "MRN-88419",
    panel: "Comprehensive Metabolic Panel",
    department: "Biochemistry",
    priority: "Routine",
    status: "Pending Review",
    collectedAt: "08:32",
  },
  {
    accessionId: "LAB-2026-0420",
    patientName: "Rohan Deshmukh",
    mrn: "MRN-88425",
    panel: "HbA1c + Fasting Glucose",
    department: "Biochemistry",
    priority: "Routine",
    status: "Verified",
    collectedAt: "08:47",
  },
  {
    accessionId: "LAB-2026-0421",
    patientName: "Priya Menon",
    mrn: "MRN-88431",
    panel: "Blood Culture & Sensitivity",
    department: "Microbiology",
    priority: "Urgent",
    status: "Processing",
    collectedAt: "09:05",
  },
  {
    accessionId: "LAB-2026-0422",
    patientName: "Vikram Kulkarni",
    mrn: "MRN-88439",
    panel: "Lipid Profile",
    department: "Biochemistry",
    priority: "Routine",
    status: "Rejected",
    collectedAt: "09:18",
  },
  {
    accessionId: "LAB-2026-0423",
    patientName: "Ananya Iyer",
    mrn: "MRN-88444",
    panel: "Thyroid Panel (TSH, FT3, FT4)",
    department: "Immunoassay",
    priority: "Routine",
    status: "Verified",
    collectedAt: "09:29",
  },
  {
    accessionId: "LAB-2026-0424",
    patientName: "Siddharth Verma",
    mrn: "MRN-88450",
    panel: "D-Dimer Quantitative",
    department: "Coagulation",
    priority: "STAT",
    status: "Pending Review",
    collectedAt: "09:42",
  },
];

const statusBadgeVariant = {
  Verified: "success",
  "Pending Review": "warning",
  Processing: "info",
  Critical: "danger",
  Rejected: "neutral",
} as const;

const priorityBadgeVariant = {
  STAT: "stat",
  Urgent: "warning",
  Routine: "outline",
} as const;

const SECTION_LINKS = [
  { id: "tokens", label: "Design Tokens" },
  { id: "buttons", label: "Buttons" },
  { id: "forms", label: "Forms" },
  { id: "display", label: "Data Display" },
  { id: "tables", label: "Tables & Pagination" },
  { id: "feedback", label: "Feedback & Overlays" },
  { id: "navigation", label: "Navigation & Utility" },
];

export function DesignSystemShowcase() {
  const { toast } = useToast();

  // Button & Form interactive states
  const [simulatingSave, setSimulatingSave] = React.useState(false);
  const [department, setDepartment] = React.useState("hematology");
  const [priority, setPriority] = React.useState("routine");
  const [autoVerify, setAutoVerify] = React.useState(true);
  const [fastingConfirmed, setFastingConfirmed] = React.useState<boolean | "indeterminate">(
    "indeterminate"
  );

  // Table interactive states
  const [tableQuery, setTableQuery] = React.useState("");
  const [sortKey, setSortKey] = React.useState<"accessionId" | "patientName">("accessionId");
  const [sortDir, setSortDir] = React.useState<SortDirection>("asc");
  const [density, setDensity] = React.useState<TableDensity>("default");
  const [showTableSkeleton, setShowTableSkeleton] = React.useState(false);
  const [currentPage, setCurrentPage] = React.useState(1);
  const [selectedRows, setSelectedRows] = React.useState<string[]>(["LAB-2026-0418"]);
  const pageSize = 4;

  // Overlay & Alert states
  const [showDismissibleAlert, setShowDismissibleAlert] = React.useState(true);
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [confirmLoading, setConfirmLoading] = React.useState(false);
  const [showBarcodeColumn, setShowBarcodeColumn] = React.useState(true);
  const [showTimestampColumn, setShowTimestampColumn] = React.useState(true);

  const handleSort = (key: "accessionId" | "patientName") => {
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else {
      setSortDir((prev) => (prev === "asc" ? "desc" : prev === "desc" ? null : "asc"));
    }
  };

  const filteredSamples = React.useMemo(() => {
    const q = tableQuery.trim().toLowerCase();
    const list = MOCK_SAMPLES.filter(
      (row) =>
        !q ||
        row.accessionId.toLowerCase().includes(q) ||
        row.patientName.toLowerCase().includes(q) ||
        row.panel.toLowerCase().includes(q)
    );
    if (!sortDir) return list;
    return [...list].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [tableQuery, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredSamples.length / pageSize));
  const pagedSamples = filteredSamples.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const toggleRow = (id: string) => {
    setSelectedRows((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSimulateSave = () => {
    setSimulatingSave(true);
    setTimeout(() => {
      setSimulatingSave(false);
      toast({
        tone: "success",
        title: "Sample preference saved",
        description: "Mock frontend state updated successfully.",
      });
    }, 900);
  };

  const handleConfirmReject = () => {
    setConfirmLoading(true);
    setTimeout(() => {
      setConfirmLoading(false);
      setConfirmOpen(false);
      toast({
        tone: "warning",
        title: "Specimen marked rejected",
        description: "Simulated rejection logged for LAB-2026-0422.",
      });
    }, 700);
  };

  return (
    <div className="min-h-screen bg-canvas">
      {/* Showcase Top Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
                <FlaskConical className="size-4" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-semibold tracking-tight text-foreground">
                    LabFlow UI Component Library
                  </h1>
                  <Badge variant="primary" size="sm">
                    Phase 1 · Part 1.3
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Reusable healthcare SaaS primitives powered by LabFlow design tokens
                </p>
              </div>
            </div>
          </div>

          <nav aria-label="Showcase sections" className="flex flex-wrap gap-1.5">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-sm border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground-secondary transition-colors hover:border-border-strong hover:bg-surface-subtle hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 sm:px-6">
        {/* 1. DESIGN TOKENS */}
        <section id="tokens" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">1. Design Tokens</h2>
            <p className="text-xs text-muted-foreground">
              Light-first clinical palette, semantic laboratory statuses, and monospace numeric clarity.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Colour Palette & Clinical Statuses</CardTitle>
                  <CardDescription>Primary brand teal, neutral slates, and semantic tones</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { name: "Canvas", cls: "bg-canvas border border-border", hex: "#F8FAFC" },
                  { name: "Surface", cls: "bg-surface border border-border", hex: "#FFFFFF" },
                  { name: "Primary Teal", cls: "bg-primary text-primary-foreground", hex: "#0F766E" },
                  { name: "Secondary Sky", cls: "bg-secondary text-inverse-foreground", hex: "#0369A1" },
                  { name: "Success", cls: "bg-success-bg border border-success-border text-success-text", hex: "#16A34A" },
                  { name: "Warning", cls: "bg-warning-bg border border-warning-border text-warning-text", hex: "#D97706" },
                  { name: "Danger", cls: "bg-danger-bg border border-danger-border text-danger-text", hex: "#DC2626" },
                  { name: "STAT Urgent", cls: "bg-stat-bg border border-stat-border text-stat-text", hex: "#BE123C" },
                  { name: "Neutral", cls: "bg-neutral-bg border border-neutral-border text-neutral-text", hex: "#64748B" },
                ].map((swatch) => (
                  <div key={swatch.name} className="space-y-1">
                    <div
                      className={`flex h-10 items-center justify-between rounded-sm px-2.5 text-xs font-medium ${swatch.cls}`}
                    >
                      <span>{swatch.name}</span>
                    </div>
                    <p className="font-mono text-2xs text-muted-foreground">{swatch.hex}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Typography & Monospace Data</CardTitle>
                  <CardDescription>High-density legibility with tabular numeric figures</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-baseline justify-between border-b border-border-subtle pb-2">
                  <span className="text-xl font-semibold text-foreground">Page Title (20px)</span>
                  <span className="font-mono text-2xs text-muted-foreground">text-xl</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-border-subtle pb-2">
                  <span className="text-base font-semibold text-foreground">Section Heading (16px)</span>
                  <span className="font-mono text-2xs text-muted-foreground">text-base</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-border-subtle pb-2">
                  <span className="text-sm text-foreground-secondary">Default body &amp; table cell (14px)</span>
                  <span className="font-mono text-2xs text-muted-foreground">text-sm</span>
                </div>
                <div className="flex items-baseline justify-between border-b border-border-subtle pb-2">
                  <span className="text-xs text-muted-foreground">Metadata, labels &amp; captions (12px)</span>
                  <span className="font-mono text-2xs text-muted-foreground">text-xs</span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-sm text-foreground tabular-nums">
                    ACC-2026-0418 · Hgb 13.8 g/dL
                  </span>
                  <span className="font-mono text-2xs text-muted-foreground">font-mono</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 2. BUTTONS */}
        <section id="buttons" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">2. Buttons</h2>
            <p className="text-xs text-muted-foreground">
              Five semantic variants across compact, default, large, and icon-only sizes.
            </p>
          </div>

          <Card>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Variants</p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button variant="primary">
                    <Plus aria-hidden="true" />
                    Register Patient
                  </Button>
                  <Button variant="secondary">Save Draft</Button>
                  <Button variant="outline">
                    <Download aria-hidden="true" />
                    Export CSV
                  </Button>
                  <Button variant="ghost">Reset Filters</Button>
                  <Button variant="destructive">
                    <Trash2 aria-hidden="true" />
                    Reject Sample
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Sizes</p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button size="sm">Small (32px)</Button>
                    <Button size="md">Medium (36px)</Button>
                    <Button size="lg">Large (40px)</Button>
                    <Button size="icon" variant="outline" aria-label="Filter options">
                      <SlidersHorizontal aria-hidden="true" />
                    </Button>
                    <Button size="icon-sm" variant="ghost" aria-label="Refresh queue">
                      <RefreshCw aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Loading &amp; Disabled States</p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button loading={simulatingSave} loadingText="Saving..." onClick={handleSimulateSave}>
                      Click to Test Loading
                    </Button>
                    <Button variant="outline" loading loadingText="Syncing...">
                      Sync
                    </Button>
                    <Button disabled>Disabled Primary</Button>
                    <Button variant="outline" disabled>
                      Disabled Outline
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 3. FORM ELEMENTS */}
        <section id="forms" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">3. Form Elements</h2>
            <p className="text-xs text-muted-foreground">
              Inputs, textareas, selects, checkboxes, radio groups, and switches with error and disabled states.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Inputs, Textarea &amp; Select</CardTitle>
                  <CardDescription>Consistent 36px control alignment and clear validation states</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Sample Barcode"
                    htmlFor="demo-barcode"
                    required
                    hint="Scan or enter 12-character accession code"
                  >
                    <Input
                      id="demo-barcode"
                      placeholder="LAB-2026-0418"
                      leftAdornment={<Barcode aria-hidden="true" />}
                    />
                  </FormField>

                  <FormField label="Department" htmlFor="demo-dept" required>
                    <Select value={department} onValueChange={setDepartment}>
                      <SelectTrigger id="demo-dept">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hematology">Hematology</SelectItem>
                        <SelectItem value="biochemistry">Clinical Biochemistry</SelectItem>
                        <SelectItem value="microbiology">Microbiology</SelectItem>
                        <SelectItem value="immunoassay">Immunoassay</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Hemoglobin (Error state)"
                    htmlFor="demo-hgb"
                    error="Numeric value outside plausible range (0–25 g/dL)."
                  >
                    <Input id="demo-hgb" defaultValue="48.2" error />
                  </FormField>

                  <FormField label="Analyzer Reference (Disabled)" htmlFor="demo-disabled">
                    <Input id="demo-disabled" defaultValue="Cobas c 311 · Auto-linked" disabled />
                  </FormField>
                </div>

                <FormField label="Clinical Remarks" htmlFor="demo-notes">
                  <Textarea
                    id="demo-notes"
                    placeholder="Add specimen condition, hemolysis notes, or pathologist comments..."
                  />
                </FormField>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Selection Controls</CardTitle>
                  <CardDescription>Checkboxes (including indeterminate), radio priority, and switches</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-3">
                  <p className="text-xs font-medium text-muted-foreground">Checkboxes</p>
                  <Checkbox
                    checked={fastingConfirmed}
                    onCheckedChange={setFastingConfirmed}
                    label="Patient fasting status verified (8–12 hours)"
                    description="Click to cycle from indeterminate to checked/unchecked."
                  />
                  <Checkbox
                    defaultChecked
                    label="Include reference range intervals on printed report"
                  />
                  <Checkbox
                    disabled
                    label="Override quality control lock (supervisor permission required)"
                  />
                </div>

                <Separator />

                <div className="space-y-2.5">
                  <p className="text-xs font-medium text-muted-foreground">Order Priority (Radio Group)</p>
                  <RadioGroup
                    value={priority}
                    onValueChange={setPriority}
                    orientation="horizontal"
                  >
                    <RadioGroupItem value="routine" label="Routine (Same day)" />
                    <RadioGroupItem value="urgent" label="Urgent (< 2 hrs)" />
                    <RadioGroupItem value="stat" label="STAT (Immediate)" />
                  </RadioGroup>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-xs font-medium text-muted-foreground">Switches</p>
                  <Switch
                    checked={autoVerify}
                    onCheckedChange={setAutoVerify}
                    label="Auto-flag critical panic values"
                    description="Highlight results exceeding critical clinical thresholds."
                  />
                  <Switch
                    size="sm"
                    disabled
                    label="Direct HL7 analyzer push (disabled)"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 4. DATA DISPLAY */}
        <section id="display" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">4. Data Display</h2>
            <p className="text-xs text-muted-foreground">
              Badges, live status indicators, structured cards, and user avatars.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <div>
                  <CardTitle>Badges &amp; Status Indicators</CardTitle>
                  <CardDescription>Clear visual distinction between workflow, priority, and analyzer states</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="neutral" dot>Draft</Badge>
                  <Badge variant="primary" dot>In Lab</Badge>
                  <Badge variant="info" dot>Processing</Badge>
                  <Badge variant="warning" dot>Pending Review</Badge>
                  <Badge variant="success" dot>Verified</Badge>
                  <Badge variant="danger" dot>Critical Value</Badge>
                  <Badge variant="stat">STAT</Badge>
                  <Badge variant="outline">EDTA Whole Blood</Badge>
                </div>

                <Separator />

                <div className="grid gap-3 sm:grid-cols-2">
                  <StatusIndicator tone="success" pulse label="Cobas c 311 Analyzer · Online" />
                  <StatusIndicator tone="warning" label="Sysmex XN-550 · Calibration Due" />
                  <StatusIndicator tone="danger" label="QC Control · Out of Range" />
                  <StatusIndicator tone="info" mutedLabel label="LIS Sync · Last updated 12s ago" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Avatars &amp; Card Footer</CardTitle>
                  <CardDescription>Staff &amp; pathologist identity chips</CardDescription>
                </div>
                <CardAction>
                  <Badge variant="success" size="sm">On Duty</Badge>
                </CardAction>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar size="xs"><AvatarFallback>DR</AvatarFallback></Avatar>
                  <Avatar size="sm"><AvatarFallback>AK</AvatarFallback></Avatar>
                  <Avatar size="md"><AvatarFallback>PN</AvatarFallback></Avatar>
                  <Avatar size="lg"><AvatarFallback>SV</AvatarFallback></Avatar>
                </div>
                <div className="flex items-center gap-3 rounded-sm border border-border-subtle bg-surface-subtle/60 p-2.5">
                  <Avatar size="md">
                    <AvatarFallback>DR</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      Dr. Kavita Rao, MD
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      Chief Pathologist · Reg #MC-48210
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <span className="text-xs text-muted-foreground">Shift: 08:00–16:00</span>
                <Button size="sm" variant="ghost">View Profile</Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* 5. DATA TABLES & PAGINATION */}
        <section id="tables" className="scroll-mt-24 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                5. Data Tables, Sorting, Pagination &amp; Empty States
              </h2>
              <p className="text-xs text-muted-foreground">
                Interactive sample queue table demonstrating sorting, row selection, density, loading skeletons, and empty states.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={showTableSkeleton ? "primary" : "outline"}
                onClick={() => setShowTableSkeleton((v) => !v)}
              >
                {showTableSkeleton ? "Hide Skeleton" : "Preview Loading"}
              </Button>
              <Select
                value={density}
                onValueChange={(v) => setDensity(v as TableDensity)}
              >
                <SelectTrigger size="sm" className="w-36" aria-label="Table row density">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact">Compact Rows</SelectItem>
                  <SelectItem value="default">Default Rows</SelectItem>
                  <SelectItem value="relaxed">Relaxed Rows</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Card>
            <CardHeader className="flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:max-w-xs">
                <Input
                  size="sm"
                  value={tableQuery}
                  onChange={(e) => {
                    setTableQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search accession ID, patient, or test..."
                  leftAdornment={<Search aria-hidden="true" />}
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {selectedRows.length} selected
                </span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size="sm" variant="outline">
                      <SlidersHorizontal aria-hidden="true" />
                      Columns
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Visible Columns</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuCheckboxItem
                      checked={showBarcodeColumn}
                      onCheckedChange={setShowBarcodeColumn}
                    >
                      Accession ID
                    </DropdownMenuCheckboxItem>
                    <DropdownMenuCheckboxItem
                      checked={showTimestampColumn}
                      onCheckedChange={setShowTimestampColumn}
                    >
                      Collected Time
                    </DropdownMenuCheckboxItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {showTableSkeleton ? (
                <TableSkeleton rows={4} columns={6} />
              ) : pagedSamples.length === 0 ? (
                <EmptyState
                  icon={<Search aria-hidden="true" />}
                  title="No matching samples found"
                  description="No laboratory specimens matched your current search criteria. Try clearing the search filter."
                  action={
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setTableQuery("");
                        setCurrentPage(1);
                      }}
                    >
                      Clear Search Filter
                    </Button>
                  }
                />
              ) : (
                <Table density={density}>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">
                        <Checkbox
                          aria-label="Select all visible rows"
                          checked={
                            pagedSamples.length > 0 &&
                            pagedSamples.every((r) => selectedRows.includes(r.accessionId))
                          }
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedRows(pagedSamples.map((r) => r.accessionId));
                            } else {
                              setSelectedRows([]);
                            }
                          }}
                        />
                      </TableHead>
                      {showBarcodeColumn && (
                        <SortableTableHead
                          sortDirection={sortKey === "accessionId" ? sortDir : null}
                          onSort={() => handleSort("accessionId")}
                        >
                          Accession ID
                        </SortableTableHead>
                      )}
                      <SortableTableHead
                        sortDirection={sortKey === "patientName" ? sortDir : null}
                        onSort={() => handleSort("patientName")}
                      >
                        Patient
                      </SortableTableHead>
                      <TableHead>Test Panel</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                      {showTimestampColumn && <TableHead>Collected</TableHead>}
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedSamples.map((row) => {
                      const isSelected = selectedRows.includes(row.accessionId);
                      return (
                        <TableRow key={row.accessionId} selected={isSelected}>
                          <TableCell density={density}>
                            <Checkbox
                              aria-label={`Select ${row.accessionId}`}
                              checked={isSelected}
                              onCheckedChange={() => toggleRow(row.accessionId)}
                            />
                          </TableCell>
                          {showBarcodeColumn && (
                            <TableCell
                              density={density}
                              className="font-mono text-xs font-medium text-foreground whitespace-nowrap"
                            >
                              {row.accessionId}
                            </TableCell>
                          )}
                          <TableCell density={density}>
                            <div className="font-medium text-foreground">{row.patientName}</div>
                            <div className="font-mono text-2xs text-muted-foreground">{row.mrn}</div>
                          </TableCell>
                          <TableCell density={density}>
                            <div>{row.panel}</div>
                            <div className="text-xs text-muted-foreground">{row.department}</div>
                          </TableCell>
                          <TableCell density={density}>
                            <Badge variant={priorityBadgeVariant[row.priority]} size="sm">
                              {row.priority}
                            </Badge>
                          </TableCell>
                          <TableCell density={density}>
                            <Badge variant={statusBadgeVariant[row.status]} dot>
                              {row.status}
                            </Badge>
                          </TableCell>
                          {showTimestampColumn && (
                            <TableCell
                              density={density}
                              className="font-mono text-xs text-muted-foreground tabular-nums"
                            >
                              {row.collectedAt}
                            </TableCell>
                          )}
                          <TableCell density={density} className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  size="icon-sm"
                                  variant="ghost"
                                  aria-label={`Actions for ${row.accessionId}`}
                                >
                                  <MoreHorizontal aria-hidden="true" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuLabel>{row.accessionId}</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() =>
                                    toast({
                                      tone: "info",
                                      title: "Opening specimen details",
                                      description: `${row.patientName} — ${row.panel}`,
                                    })
                                  }
                                >
                                  <Eye aria-hidden="true" />
                                  Inspect Sample
                                  <DropdownMenuShortcut>V</DropdownMenuShortcut>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    toast({
                                      tone: "success",
                                      title: "Barcode copied",
                                      description: `${row.accessionId} copied to clipboard.`,
                                    })
                                  }
                                >
                                  <Copy aria-hidden="true" />
                                  Copy Accession ID
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant="destructive"
                                  onClick={() => setConfirmOpen(true)}
                                >
                                  <Trash2 aria-hidden="true" />
                                  Reject Specimen
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredSamples.length}
                pageSize={pageSize}
                itemLabel="specimens"
                onPageChange={setCurrentPage}
              />
            </CardContent>
          </Card>
        </section>

        {/* 6. FEEDBACK & OVERLAYS */}
        <section id="feedback" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              6. Feedback, Alerts, Tooltips, Dialogs &amp; Toasts
            </h2>
            <p className="text-xs text-muted-foreground">
              Accessible clinical alerts, hover tooltips, modal dialogs, destructive confirmations, and live toast notifications.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Alerts</CardTitle>
                  <CardDescription>Inline operational &amp; clinical notifications</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <Alert tone="danger">
                  <AlertTitle>Critical Value Alert · Potassium 6.4 mmol/L</AlertTitle>
                  <AlertDescription>
                    Immediate clinician notification required for LAB-2026-0418 before report release.
                  </AlertDescription>
                </Alert>

                <Alert tone="warning">
                  <AlertTitle>Reagent Lot Expiring Soon</AlertTitle>
                  <AlertDescription>
                    HbA1c Calibrator Kit (Lot #CAL-902) expires in 5 days.
                  </AlertDescription>
                </Alert>

                <Alert tone="success">
                  <AlertTitle>Daily QC Passed</AlertTitle>
                  <AlertDescription>
                    All Westgard rules satisfied across 3 chemistry controls.
                  </AlertDescription>
                </Alert>

                {showDismissibleAlert ? (
                  <Alert
                    tone="info"
                    onDismiss={() => setShowDismissibleAlert(false)}
                    action={
                      <Button size="sm" variant="outline">
                        Review
                      </Button>
                    }
                  >
                    <AlertTitle>Analyzer Firmware Update Scheduled</AlertTitle>
                    <AlertDescription>
                      Maintenance window tonight at 23:30 IST.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowDismissibleAlert(true)}
                  >
                    Restore Dismissed Alert
                  </Button>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Dialogs, Tooltips &amp; Toasts</CardTitle>
                  <CardDescription>Interactive overlay triggers and confirmation flows</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Dialogs &amp; Confirmation</p>
                  <div className="flex flex-wrap gap-2.5">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline">
                          <FileText aria-hidden="true" />
                          Open Specimen Dialog
                        </Button>
                      </DialogTrigger>
                      <DialogContent size="md">
                        <DialogHeader>
                          <DialogTitle>Specimen Details · LAB-2026-0418</DialogTitle>
                          <DialogDescription>
                            Inspect collection metadata and tube integrity before verification.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogBody className="space-y-3 text-sm">
                          <div className="grid grid-cols-2 gap-3 rounded-md border border-border-subtle bg-surface-subtle/60 p-3 text-xs">
                            <div>
                              <span className="text-muted-foreground">Patient</span>
                              <p className="font-medium text-foreground">Aarav Sharma (34Y / M)</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Container</span>
                              <p className="font-medium text-foreground">Lavender EDTA · 3.0 mL</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Collected By</span>
                              <p className="font-medium text-foreground">N. Kulkarni (Phlebotomy)</p>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Priority</span>
                              <p className="font-medium text-stat-text">STAT · Immediate</p>
                            </div>
                          </div>
                        </DialogBody>
                        <DialogFooter>
                          <Button variant="outline">Close</Button>
                          <Button variant="primary">
                            <Check aria-hidden="true" />
                            Mark Received
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Button variant="destructive" onClick={() => setConfirmOpen(true)}>
                      <AlertTriangle aria-hidden="true" />
                      Open Confirm Dialog
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Tooltips</p>
                  <div className="flex flex-wrap gap-2.5">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button size="sm" variant="secondary">
                          Hover or Focus for Tooltip
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        Delta check compares current result against prior visit baseline.
                      </TooltipContent>
                    </Tooltip>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Toast Notifications</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast({
                          tone: "success",
                          title: "Report approved & signed",
                          description: "LAB-2026-0420 is ready for patient delivery.",
                        })
                      }
                    >
                      Success Toast
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast({
                          tone: "warning",
                          title: "Hemolysis detected",
                          description: "Repeat collection advised for sample LAB-2026-0422.",
                        })
                      }
                    >
                      Warning Toast
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        toast({
                          tone: "danger",
                          title: "Analyzer connection lost",
                          description: "Sysmex XN-550 stopped responding on port COM3.",
                        })
                      }
                    >
                      Danger Toast
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 7. NAVIGATION & UTILITY */}
        <section id="navigation" className="scroll-mt-24 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              7. Navigation &amp; Utility Primitives
            </h2>
            <p className="text-xs text-muted-foreground">
              Breadcrumbs, underline &amp; pill tabs, loading skeletons, spinners, and separators.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Breadcrumbs &amp; Tabs</CardTitle>
                  <CardDescription>Page hierarchy and sub-view navigation</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Breadcrumbs</p>
                  <Breadcrumbs
                    items={[
                      { label: "Laboratory", href: "#navigation" },
                      { label: "Sample Tracking", href: "#navigation" },
                      { label: "LAB-2026-0418" },
                    ]}
                  />
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Underline Tabs</p>
                  <Tabs defaultValue="pending">
                    <TabsList variant="underline">
                      <TabsTrigger value="pending" variant="underline">
                        Pending Verification (12)
                      </TabsTrigger>
                      <TabsTrigger value="approved" variant="underline">
                        Approved Today (48)
                      </TabsTrigger>
                      <TabsTrigger value="amended" variant="underline">
                        Amended (2)
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="pending">
                      <p className="text-xs text-muted-foreground">
                        Showing mock queue for results awaiting pathologist review.
                      </p>
                    </TabsContent>
                    <TabsContent value="approved">
                      <p className="text-xs text-muted-foreground">
                        Showing mock queue for digitally signed final medical reports.
                      </p>
                    </TabsContent>
                    <TabsContent value="amended">
                      <p className="text-xs text-muted-foreground">
                        Showing mock queue for reports with post-release corrections.
                      </p>
                    </TabsContent>
                  </Tabs>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Pill Tabs</p>
                  <Tabs defaultValue="day">
                    <TabsList variant="pill">
                      <TabsTrigger value="day" variant="pill">Today</TabsTrigger>
                      <TabsTrigger value="week" variant="pill">7 Days</TabsTrigger>
                      <TabsTrigger value="month" variant="pill">30 Days</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div>
                  <CardTitle>Spinners &amp; Loading Skeletons</CardTitle>
                  <CardDescription>Graceful loading states for asynchronous data</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Spinners</p>
                  <div className="flex items-center gap-5">
                    <Spinner size="xs" />
                    <Spinner size="sm" />
                    <Spinner size="md" />
                    <Spinner size="lg" />
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <Spinner size="sm" /> Fetching analyzer results...
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">Skeleton Primitives</p>
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <CardSkeleton className="mt-3" />
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        tone="destructive"
        title="Reject specimen LAB-2026-0422?"
        description="This marks the specimen as rejected due to hemolysis or insufficient volume and queues a recollection request."
        confirmLabel="Confirm Rejection"
        loading={confirmLoading}
        onConfirm={handleConfirmReject}
      />
    </div>
  );
}
