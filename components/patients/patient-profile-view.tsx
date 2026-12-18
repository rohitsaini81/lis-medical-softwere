"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  FlaskConical,
  Phone,
  Printer,
  Receipt,
  RefreshCw,
  UserX,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardSkeleton,
  CardTitle,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Skeleton,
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
  useToast,
} from "@/components/ui";
import { PageContainer } from "@/components/layout";
import { formatDisplayDate } from "@/data/mock-patients";
import {
  formatCurrencyINR,
  getMockPatientProfileDetails,
} from "@/data/mock-patient-profiles";
import { PatientRegistrationDialog } from "@/components/patients/patient-registration-dialog";
import { usePatients } from "@/components/patients/patient-store";
import type { BadgeProps } from "@/components/ui";
import type {
  InvoicePaymentStatus,
  OrderReportStatus,
  OrderResultStatus,
  OrderSampleStatus,
  PatientReportSummary,
  PatientTestOrder,
} from "@/types/patient";

type ProfileTab = "overview" | "test-history" | "reports" | "billing";

type BadgeVariant = NonNullable<BadgeProps["variant"]>;

const sampleStatusVariant: Record<OrderSampleStatus, BadgeVariant> = {
  Pending: "warning",
  Collected: "info",
  Processing: "info",
  Completed: "success",
  Rejected: "danger",
  "Recollection Required": "danger",
  Cancelled: "neutral",
};

const resultStatusVariant: Record<OrderResultStatus, BadgeVariant> = {
  Pending: "warning",
  Entered: "info",
  Verified: "success",
  Cancelled: "neutral",
};

const reportStatusVariant: Record<
  OrderReportStatus | PatientReportSummary["status"],
  BadgeVariant
> = {
  "Not Generated": "neutral",
  Pending: "warning",
  "Pending Sign-off": "warning",
  Ready: "success",
  Dispatched: "info",
  Cancelled: "neutral",
};

const invoiceStatusVariant: Record<InvoicePaymentStatus, "success" | "warning" | "danger"> = {
  Paid: "success",
  Partial: "warning",
  Unpaid: "danger",
};

const activityDotTone = {
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  neutral: "bg-neutral",
} as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export interface PatientProfileViewProps {
  patientId: string;
}

export function PatientProfileView({ patientId }: PatientProfileViewProps) {
  const { getPatientById } = usePatients();
  const { toast } = useToast();

  const decodedId = decodeURIComponent(patientId);
  const patient = getPatientById(decodedId);

  const [activeTab, setActiveTab] = React.useState<ProfileTab>("overview");
  const [editOpen, setEditOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [inspectedOrder, setInspectedOrder] = React.useState<PatientTestOrder | null>(
    null
  );
  const [previewReport, setPreviewReport] =
    React.useState<PatientReportSummary | null>(null);

  const [prevPatientId, setPrevPatientId] = React.useState(decodedId);
  if (decodedId !== prevPatientId) {
    setPrevPatientId(decodedId);
    setActiveTab("overview");
  }

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        tone: "info",
        title: "Profile refreshed",
        description: `Synchronized mock records for ${patient?.patientId ?? decodedId}.`,
      });
    }, 500);
  };

  if (!patient) {
    return (
      <PageContainer>
        <div className="space-y-4">
          <Breadcrumbs
            items={[
              { label: "Dashboard", href: "/" },
              { label: "Patients", href: "/patients" },
              { label: decodedId },
            ]}
          />
          <EmptyState
            icon={<UserX aria-hidden="true" />}
            title="Patient record not found"
            description={`No patient matching "${decodedId}" was found in the current frontend session. Newly registered mock patients reset when the page reloads.`}
            action={
              <Button variant="primary" size="sm" asChild>
                <Link href="/patients">
                  <ArrowLeft aria-hidden="true" />
                  Back to Patients
                </Link>
              </Button>
            }
          />
        </div>
      </PageContainer>
    );
  }

  const profileData = getMockPatientProfileDetails(patient);
  const patientStatus = patient.totalVisits > 0 ? "Active" : "New";
  const completedReportsCount = profileData.reports.filter(
    (r) => r.status === "Ready" || r.status === "Dispatched"
  ).length;
  const pendingReportsCount =
    profileData.orders.filter((o) => o.reportStatus === "Pending").length;

  const billingSummary = profileData.invoices.reduce(
    (acc, inv) => ({
      total: acc.total + inv.totalAmount,
      paid: acc.paid + inv.paidAmount,
      outstanding: acc.outstanding + inv.outstandingAmount,
    }),
    { total: 0, paid: 0, outstanding: 0 }
  );

  return (
    <PageContainer>
      {/* Profile Header */}
      <div className="space-y-3 border-b border-border pb-5">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: "/" },
            { label: "Patients", href: "/patients" },
            { label: patient.patientId },
          ]}
        />

        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <Avatar size="lg" className="mt-0.5">
              <AvatarFallback>{getInitials(patient.fullName)}</AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold tracking-tight text-foreground">
                  {patient.fullName}
                </h1>
                <Badge variant="outline" size="sm" className="font-mono">
                  {patient.patientId}
                </Badge>
                <Badge
                  variant={patientStatus === "Active" ? "success" : "info"}
                  size="sm"
                  dot
                >
                  {patientStatus}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="tabular-nums">
                  {patient.age} yrs · {patient.gender}
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-foreground-secondary">
                  <Phone className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  {patient.phone}
                </span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  Registered {formatDisplayDate(patient.registrationDate)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/patients">
                <ArrowLeft aria-hidden="true" />
                Back to Patients
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={isLoading}
              onClick={handleRefresh}
            >
              {!isLoading && <RefreshCw aria-hidden="true" />}
              Refresh
            </Button>
            <Button variant="primary" size="sm" onClick={() => setEditOpen(true)}>
              <Edit3 aria-hidden="true" />
              Edit Patient
            </Button>
          </div>
        </div>
      </div>

      {/* Overview Summary Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Visits",
              value: patient.totalVisits,
              sub: `Last visit: ${formatDisplayDate(patient.lastVisit)}`,
              icon: Activity,
              tone: "bg-info-bg text-info-text border-info-border",
            },
            {
              label: "Total Test Orders",
              value: Math.max(patient.totalTests, profileData.orders.length),
              sub: `${profileData.orders.length} in mock history`,
              icon: FlaskConical,
              tone: "bg-primary-subtle text-primary border-primary-muted",
            },
            {
              label: "Completed Reports",
              value: completedReportsCount,
              sub: "Verified & ready/dispatched",
              icon: FileCheck2,
              tone: "bg-success-bg text-success-text border-success-border",
            },
            {
              label: "Pending Reports",
              value: pendingReportsCount,
              sub: "In processing or verification",
              icon: Clock,
              tone: "bg-warning-bg text-warning-text border-warning-border",
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      {stat.label}
                    </p>
                    <span
                      className={cn(
                        "flex size-8 items-center justify-center rounded-sm border",
                        stat.tone
                      )}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-2 text-2xl font-semibold text-foreground tabular-nums">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-2xs text-subtle-foreground">{stat.sub}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Profile Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as ProfileTab)}
      >
        <TabsList variant="underline">
          <TabsTrigger value="overview" variant="underline">
            Overview
          </TabsTrigger>
          <TabsTrigger value="test-history" variant="underline">
            Test History ({profileData.orders.length})
          </TabsTrigger>
          <TabsTrigger value="reports" variant="underline">
            Reports ({profileData.reports.length})
          </TabsTrigger>
          <TabsTrigger value="billing" variant="underline">
            Billing ({profileData.invoices.length})
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: OVERVIEW */}
        <TabsContent value="overview" className="space-y-5">
          {isLoading ? (
            <div className="grid gap-4 lg:grid-cols-3">
              <Skeleton className="h-48 lg:col-span-2" />
              <Skeleton className="h-48" />
            </div>
          ) : (
            <>
              {/* Patient Information Sections */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle className="text-sm">Personal Information</CardTitle>
                      <CardDescription>Identity &amp; demographics</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <dl className="space-y-2.5 text-xs">
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Full Name</dt>
                        <dd className="font-medium text-foreground text-right">
                          {patient.fullName}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Date of Birth</dt>
                        <dd className="font-mono font-medium text-foreground tabular-nums">
                          {formatDisplayDate(patient.dateOfBirth)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Age</dt>
                        <dd className="font-medium text-foreground tabular-nums">
                          {patient.age} years
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Gender</dt>
                        <dd className="font-medium text-foreground">{patient.gender}</dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle className="text-sm">Contact Information</CardTitle>
                      <CardDescription>Phone, email &amp; address</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <dl className="space-y-2.5 text-xs">
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Phone</dt>
                        <dd className="font-mono font-medium text-foreground tabular-nums text-right">
                          {patient.phone}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Email</dt>
                        <dd className="truncate font-medium text-foreground text-right">
                          {patient.email ?? "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Address</dt>
                        <dd className="font-medium text-foreground text-right">
                          {[patient.address, patient.city, patient.state, patient.postalCode]
                            .filter((part) => part && part !== "—")
                            .join(", ") || "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Emergency Contact</dt>
                        <dd className="font-medium text-foreground text-right">
                          {patient.emergencyContact ?? "—"}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div>
                      <CardTitle className="text-sm">Registration Details</CardTitle>
                      <CardDescription>Directory &amp; visit metadata</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <dl className="space-y-2.5 text-xs">
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Patient ID</dt>
                        <dd className="font-mono font-medium text-foreground">
                          {patient.patientId}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Registration Date</dt>
                        <dd className="font-mono font-medium text-foreground tabular-nums">
                          {formatDisplayDate(patient.registrationDate)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3 border-b border-border-subtle pb-2">
                        <dt className="text-muted-foreground">Last Visit</dt>
                        <dd className="font-mono font-medium text-foreground tabular-nums">
                          {formatDisplayDate(patient.lastVisit)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Status</dt>
                        <dd>
                          <Badge
                            variant={patientStatus === "Active" ? "success" : "info"}
                            size="sm"
                            dot
                          >
                            {patientStatus}
                          </Badge>
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Activity + Latest Orders + Recent Reports */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <Card className="lg:col-span-5">
                  <CardHeader>
                    <div>
                      <CardTitle className="text-sm">Recent Activity</CardTitle>
                      <CardDescription>Latest patient workflow events</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {profileData.activities.length === 0 ? (
                      <EmptyState
                        compact
                        title="No activity recorded"
                        description="Visits, sample collections, and reports will appear here."
                      />
                    ) : (
                      <ul className="space-y-3.5">
                        {profileData.activities.map((item) => (
                          <li key={item.id} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className={cn(
                                "mt-1.5 size-2 shrink-0 rounded-full",
                                activityDotTone[item.tone]
                              )}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-foreground">
                                {item.title}
                              </p>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {item.detail}
                              </p>
                              <p className="mt-0.5 font-mono text-2xs text-subtle-foreground">
                                {item.timestamp}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>

                <div className="space-y-4 lg:col-span-7">
                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle className="text-sm">Latest Test Orders</CardTitle>
                        <CardDescription>Most recent diagnostic requisitions</CardDescription>
                      </div>
                      {profileData.orders.length > 0 && (
                        <CardAction>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setActiveTab("test-history")}
                          >
                            View all
                          </Button>
                        </CardAction>
                      )}
                    </CardHeader>
                    <CardContent>
                      {profileData.orders.length === 0 ? (
                        <EmptyState
                          compact
                          icon={<FlaskConical aria-hidden="true" />}
                          title="No test orders yet"
                          description="This patient has no recorded laboratory orders."
                        />
                      ) : (
                        <div className="divide-y divide-border-subtle">
                          {profileData.orders.slice(0, 3).map((order) => (
                            <div
                              key={order.id}
                              className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground">
                                  {order.testName}
                                </p>
                                <p className="font-mono text-2xs text-muted-foreground tabular-nums">
                                  {order.orderId} · {formatDisplayDate(order.orderDate)}
                                </p>
                              </div>
                              <Badge
                                variant={sampleStatusVariant[order.sampleStatus]}
                                size="sm"
                                dot
                              >
                                {order.sampleStatus}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div>
                        <CardTitle className="text-sm">Recent Reports</CardTitle>
                        <CardDescription>Latest released or pending reports</CardDescription>
                      </div>
                      {profileData.reports.length > 0 && (
                        <CardAction>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setActiveTab("reports")}
                          >
                            View all
                          </Button>
                        </CardAction>
                      )}
                    </CardHeader>
                    <CardContent>
                      {profileData.reports.length === 0 ? (
                        <EmptyState
                          compact
                          icon={<FileText aria-hidden="true" />}
                          title="No reports available"
                          description="Generated diagnostic reports will appear here."
                        />
                      ) : (
                        <div className="divide-y divide-border-subtle">
                          {profileData.reports.slice(0, 3).map((report) => (
                            <div
                              key={report.id}
                              className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-foreground">
                                  {report.testName}
                                </p>
                                <p className="font-mono text-2xs text-muted-foreground tabular-nums">
                                  {report.reportId} · {formatDisplayDate(report.reportDate)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant={reportStatusVariant[report.status]}
                                  size="sm"
                                  dot
                                >
                                  {report.status}
                                </Badge>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setPreviewReport(report)}
                                >
                                  <Eye aria-hidden="true" />
                                  Preview
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </>
          )}
        </TabsContent>

        {/* TAB 2: TEST HISTORY */}
        <TabsContent value="test-history">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Test History</CardTitle>
                <CardDescription>
                  Historical test orders and processing status for {patient.fullName}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <TableSkeleton rows={4} columns={7} />
              ) : profileData.orders.length === 0 ? (
                <EmptyState
                  icon={<FlaskConical aria-hidden="true" />}
                  title="No test history found"
                  description="This newly registered patient does not have any historical laboratory orders yet."
                />
              ) : (
                <Table density="default">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Test Name</TableHead>
                      <TableHead>Order Date</TableHead>
                      <TableHead>Sample Status</TableHead>
                      <TableHead>Result Status</TableHead>
                      <TableHead>Report Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profileData.orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                          {order.orderId}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {order.testName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {order.department} · {order.sampleType}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                          {formatDisplayDate(order.orderDate)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={sampleStatusVariant[order.sampleStatus]}
                            size="sm"
                            dot
                          >
                            {order.sampleStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={resultStatusVariant[order.resultStatus]}
                            size="sm"
                            dot
                          >
                            {order.resultStatus}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={reportStatusVariant[order.reportStatus]}
                            size="sm"
                            dot
                          >
                            {order.reportStatus}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setInspectedOrder(order)}
                          >
                            <Eye aria-hidden="true" />
                            View Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 3: REPORTS */}
        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Medical Reports</CardTitle>
                <CardDescription>
                  Generated laboratory reports and sign-off status (mock records)
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <TableSkeleton rows={4} columns={5} />
              ) : profileData.reports.length === 0 ? (
                <EmptyState
                  icon={<FileText aria-hidden="true" />}
                  title="No reports generated yet"
                  description="Completed test orders will generate verifiable medical reports here."
                />
              ) : (
                <Table density="default">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Report ID</TableHead>
                      <TableHead>Test Name</TableHead>
                      <TableHead>Report Date</TableHead>
                      <TableHead>Report Status</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profileData.reports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell className="font-mono text-xs font-medium text-foreground whitespace-nowrap">
                          {report.reportId}
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-foreground">
                            {report.testName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {report.verifiedBy}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                          {formatDisplayDate(report.reportDate)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={reportStatusVariant[report.status]}
                            size="sm"
                            dot
                          >
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewReport(report)}
                          >
                            <Eye aria-hidden="true" />
                            Preview
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 4: BILLING */}
        <TabsContent value="billing">
          <Card>
            <CardHeader className="flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Billing &amp; Invoices</CardTitle>
                <CardDescription>
                  Patient billing history and outstanding balances (mock data)
                </CardDescription>
              </div>
              {profileData.invoices.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
                  <span className="text-muted-foreground">
                    Billed:{" "}
                    <strong className="text-foreground">
                      {formatCurrencyINR(billingSummary.total)}
                    </strong>
                  </span>
                  <span className="text-muted-foreground">
                    Paid:{" "}
                    <strong className="text-success-text">
                      {formatCurrencyINR(billingSummary.paid)}
                    </strong>
                  </span>
                  <span className="text-muted-foreground">
                    Outstanding:{" "}
                    <strong
                      className={
                        billingSummary.outstanding > 0
                          ? "text-danger-text"
                          : "text-foreground"
                      }
                    >
                      {formatCurrencyINR(billingSummary.outstanding)}
                    </strong>
                  </span>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <TableSkeleton rows={4} columns={6} />
              ) : profileData.invoices.length === 0 ? (
                <EmptyState
                  icon={<Receipt aria-hidden="true" />}
                  title="No billing records"
                  description="Invoices created for this patient's test orders will appear here."
                />
              ) : (
                <Table density="default">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice ID</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Total Amount</TableHead>
                      <TableHead className="text-right">Paid Amount</TableHead>
                      <TableHead className="text-right">Outstanding</TableHead>
                      <TableHead>Payment Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profileData.invoices.map((inv) => (
                      <TableRow key={inv.id}>
                        <TableCell>
                          <div className="font-mono text-xs font-medium text-foreground">
                            {inv.invoiceId}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {inv.description}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                          {formatDisplayDate(inv.date)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-medium text-foreground tabular-nums">
                          {formatCurrencyINR(inv.totalAmount)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-success-text tabular-nums">
                          {formatCurrencyINR(inv.paidAmount)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-medium tabular-nums">
                          <span
                            className={
                              inv.outstandingAmount > 0
                                ? "text-danger-text"
                                : "text-muted-foreground"
                            }
                          >
                            {formatCurrencyINR(inv.outstandingAmount)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={invoiceStatusVariant[inv.status]}
                            size="sm"
                            dot
                          >
                            {inv.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Patient Dialog */}
      <PatientRegistrationDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        initialPatient={patient}
      />

      {/* Order Details Dialog */}
      <Dialog
        open={inspectedOrder !== null}
        onOpenChange={(open) => !open && setInspectedOrder(null)}
      >
        <DialogContent size="sm">
          <DialogHeader>
            <DialogTitle>Order Details · {inspectedOrder?.orderId}</DialogTitle>
            <DialogDescription>
              Mock diagnostic requisition metadata for {patient.fullName}.
            </DialogDescription>
          </DialogHeader>
          {inspectedOrder && (
            <DialogBody>
              <dl className="grid grid-cols-2 gap-3 rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 text-xs">
                <div>
                  <dt className="text-muted-foreground">Test Name</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {inspectedOrder.testName}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Department</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {inspectedOrder.department}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Order Date</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                    {formatDisplayDate(inspectedOrder.orderDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Specimen Type</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {inspectedOrder.sampleType}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Referring Clinician</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {inspectedOrder.orderedBy}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Result Status</dt>
                  <dd className="mt-1">
                    <Badge
                      variant={resultStatusVariant[inspectedOrder.resultStatus]}
                      size="sm"
                      dot
                    >
                      {inspectedOrder.resultStatus}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </DialogBody>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setInspectedOrder(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Report Preview Dialog */}
      <Dialog
        open={previewReport !== null}
        onOpenChange={(open) => !open && setPreviewReport(null)}
      >
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle>Report Preview · {previewReport?.reportId}</DialogTitle>
            <DialogDescription>
              Mock administrative preview — full formatted PDF layout arrives in Phase 7.
            </DialogDescription>
          </DialogHeader>
          {previewReport && (
            <DialogBody>
              <dl className="grid grid-cols-1 gap-3 rounded-md border border-border-subtle bg-surface-subtle/50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Patient</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {patient.fullName} ({patient.patientId})
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Linked Order</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground">
                    {previewReport.orderId}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Test Panel</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {previewReport.testName}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Report Date</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                    {formatDisplayDate(previewReport.reportDate)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Verification</dt>
                  <dd className="mt-0.5 inline-flex items-center gap-1 font-medium text-foreground">
                    <CheckCircle2
                      className="size-3.5 text-success-text"
                      aria-hidden="true"
                    />
                    {previewReport.verifiedBy}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="mt-1">
                    <Badge
                      variant={reportStatusVariant[previewReport.status]}
                      size="sm"
                      dot
                    >
                      {previewReport.status}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </DialogBody>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() =>
                toast({
                  tone: "info",
                  title: "Mock print preview",
                  description: `Prepared ${previewReport?.reportId} for print.`,
                })
              }
            >
              <Printer aria-hidden="true" />
              Print
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                toast({
                  tone: "success",
                  title: "Mock PDF downloaded",
                  description: `Downloaded ${previewReport?.reportId}.pdf.`,
                });
                setPreviewReport(null);
              }}
            >
              <Download aria-hidden="true" />
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
