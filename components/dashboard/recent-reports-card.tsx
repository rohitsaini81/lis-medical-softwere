"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Download, Eye, FileText, Printer } from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
  useToast,
} from "@/components/ui";
import {
  RECENT_REPORTS,
  type RecentReportItem,
  type ReportStatus,
} from "@/data/mock-dashboard";

const reportStatusVariant: Record<ReportStatus, "success" | "info" | "warning"> = {
  Ready: "success",
  Dispatched: "info",
  "Pending Sign-off": "warning",
};

export interface RecentReportsCardProps {
  loading?: boolean;
}

export function RecentReportsCard({ loading = false }: RecentReportsCardProps) {
  const { toast } = useToast();
  const [selectedReport, setSelectedReport] = React.useState<RecentReportItem | null>(
    null
  );

  return (
    <>
      <Card>
        <CardHeader className="flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Recent Reports</CardTitle>
            <CardDescription>
              Latest diagnostic reports generated and queued for release
            </CardDescription>
          </div>
          <CardAction>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/reports">
                All Reports
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent>
          {loading ? (
            <TableSkeleton rows={5} columns={6} />
          ) : RECENT_REPORTS.length === 0 ? (
            <EmptyState
              compact
              icon={<FileText aria-hidden="true" />}
              title="No reports generated yet"
              description="Approved and finalized laboratory reports will appear here."
            />
          ) : (
            <Table density="compact">
              <TableHeader>
                <TableRow>
                  <TableHead>Report ID</TableHead>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Test Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Report Status</TableHead>
                  <TableHead className="text-right">View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {RECENT_REPORTS.map((report) => (
                  <TableRow key={report.reportId}>
                    <TableCell
                      density="compact"
                      className="font-mono text-xs font-medium text-foreground whitespace-nowrap"
                    >
                      {report.reportId}
                    </TableCell>
                    <TableCell density="compact">
                      <span className="font-medium text-foreground">
                        {report.patientName}
                      </span>
                    </TableCell>
                    <TableCell density="compact">{report.testName}</TableCell>
                    <TableCell
                      density="compact"
                      className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums"
                    >
                      {report.date}
                    </TableCell>
                    <TableCell density="compact">
                      <Badge variant={reportStatusVariant[report.status]} dot size="sm">
                        {report.status}
                      </Badge>
                    </TableCell>
                    <TableCell density="compact" className="text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedReport(report)}
                      >
                        <Eye aria-hidden="true" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={selectedReport !== null}
        onOpenChange={(open) => !open && setSelectedReport(null)}
      >
        <DialogContent size="md">
          <DialogHeader>
            <DialogTitle>Report Summary · {selectedReport?.reportId}</DialogTitle>
            <DialogDescription>
              Mock administrative preview only — full report formatting and delivery arrive in Phase 7.
            </DialogDescription>
          </DialogHeader>
          {selectedReport && (
            <DialogBody className="space-y-4">
              <dl className="grid grid-cols-1 gap-3 rounded-md border border-border-subtle bg-surface-subtle/50 p-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Patient</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {selectedReport.patientName} ({selectedReport.patientId})
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Test Panel</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {selectedReport.testName}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Specimen Type</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {selectedReport.sampleType}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Generated At</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                    {selectedReport.date}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Verification Authority</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {selectedReport.verifiedBy}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Release Status</dt>
                  <dd className="mt-1">
                    <Badge variant={reportStatusVariant[selectedReport.status]} dot size="sm">
                      {selectedReport.status}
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
                  description: `Queued ${selectedReport?.reportId} for print preview.`,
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
                  title: "Mock PDF prepared",
                  description: `Prepared ${selectedReport?.reportId}.pdf for download.`,
                });
                setSelectedReport(null);
              }}
            >
              <Download aria-hidden="true" />
              Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
