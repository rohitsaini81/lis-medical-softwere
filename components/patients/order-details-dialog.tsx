"use client";

import * as React from "react";
import { AlertTriangle, Calendar, Clock, FlaskConical, TestTube2, User } from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Separator,
} from "@/components/ui";
import { formatDisplayDate } from "@/data/mock-patients";
import {
  REPORT_STATUS_BADGE,
  RESULT_STATUS_BADGE,
  SAMPLE_STATUS_BADGE,
} from "@/components/patients/patient-order-badges";
import type { PatientRecord, PatientTestOrder } from "@/types/patient";

export interface OrderDetailsDialogProps {
  order: PatientTestOrder | null;
  patient: Pick<
    PatientRecord,
    "patientId" | "fullName" | "age" | "gender" | "phone"
  >;
  onOpenChange: (open: boolean) => void;
}

export function OrderDetailsDialog({
  order,
  patient,
  onOpenChange,
}: OrderDetailsDialogProps) {
  const isCancelled = order?.sampleStatus === "Cancelled";
  const needsRecollection =
    order?.sampleStatus === "Rejected" ||
    order?.sampleStatus === "Recollection Required";

  return (
    <Dialog open={order !== null} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>Order Details · {order?.orderId}</DialogTitle>
            {order && (
              <Badge variant={SAMPLE_STATUS_BADGE[order.sampleStatus]} size="sm" dot>
                {order.sampleStatus}
              </Badge>
            )}
          </div>
          <DialogDescription>
            Diagnostic requisition, specimen collection details, and workflow timestamps (mock data).
          </DialogDescription>
        </DialogHeader>

        {order && (
          <DialogBody className="space-y-4">
            {/* Edge-state callouts */}
            {isCancelled && (
              <Alert tone="neutral">
                <AlertTitle>Order Cancelled</AlertTitle>
                <AlertDescription>
                  {order.sampleNote ??
                    "This order was cancelled prior to laboratory processing."}
                </AlertDescription>
              </Alert>
            )}

            {needsRecollection && (
              <Alert tone="danger" icon={<AlertTriangle aria-hidden="true" />}>
                <AlertTitle>{order.sampleStatus}</AlertTitle>
                <AlertDescription>
                  {order.sampleNote ??
                    "Specimen rejected or unsuitable for analysis. Fresh collection is required."}
                </AlertDescription>
              </Alert>
            )}

            {/* Patient & Order Metadata */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <User className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Patient Information</span>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Name</dt>
                    <dd className="font-medium text-foreground">{patient.fullName}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Patient ID</dt>
                    <dd className="font-mono font-medium text-foreground">
                      {patient.patientId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Demographics</dt>
                    <dd className="text-foreground tabular-nums">
                      {patient.age} yrs · {patient.gender}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="font-mono text-foreground tabular-nums">
                      {patient.phone}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <TestTube2 className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Sample Collection</span>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Collection Date</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {order.sampleCollectionDate
                        ? formatDisplayDate(order.sampleCollectionDate)
                        : "Not collected"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Sample Barcode</dt>
                    <dd className="font-mono font-medium text-foreground">
                      {order.sampleBarcode ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Specimen Type</dt>
                    <dd className="font-medium text-foreground text-right">
                      {order.sampleType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Collected By</dt>
                    <dd className="text-foreground text-right">
                      {order.collectedBy ?? "—"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Ordered Tests */}
            <div className="rounded-md border border-border p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <FlaskConical className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Ordered Tests · {order.testName}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {order.department} · Ordered by {order.orderedBy}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {order.orderedTests.map((testItem) => (
                  <Badge key={testItem} variant="outline" size="sm">
                    {testItem}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Status Breakdown */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-md border border-border-subtle bg-surface p-3">
                <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                  Processing / Sample
                </p>
                <div className="mt-1.5">
                  <Badge variant={SAMPLE_STATUS_BADGE[order.sampleStatus]} dot>
                    {order.sampleStatus}
                  </Badge>
                </div>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface p-3">
                <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                  Result Status
                </p>
                <div className="mt-1.5">
                  <Badge variant={RESULT_STATUS_BADGE[order.resultStatus]} dot>
                    {order.resultStatus}
                  </Badge>
                </div>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface p-3">
                <p className="text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                  Report Status
                </p>
                <div className="mt-1.5">
                  <Badge variant={REPORT_STATUS_BADGE[order.reportStatus]} dot>
                    {order.reportStatus}
                  </Badge>
                </div>
              </div>
            </div>

            <Separator />

            {/* Relevant Timestamps */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <span>Workflow Timestamps</span>
              </div>
              <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-center gap-2 rounded-sm border border-border-subtle px-2.5 py-2">
                  <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-2xs text-muted-foreground">Ordered At</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {order.timestamps.orderedAt}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-sm border border-border-subtle px-2.5 py-2">
                  <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-2xs text-muted-foreground">Collected At</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {order.timestamps.collectedAt ?? "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-sm border border-border-subtle px-2.5 py-2">
                  <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-2xs text-muted-foreground">Processed At</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {order.timestamps.processedAt ?? "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-sm border border-border-subtle px-2.5 py-2">
                  <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-2xs text-muted-foreground">Verified At</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {order.timestamps.verifiedAt ?? "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-sm border border-border-subtle px-2.5 py-2">
                  <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <dt className="text-2xs text-muted-foreground">Report Generated</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {order.timestamps.reportGeneratedAt ?? "Not generated"}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>
          </DialogBody>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
