"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calendar,
  FlaskConical,
  Lock,
  TestTube2,
  User,
} from "lucide-react";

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
} from "@/components/ui";
import { formatDisplayDate } from "@/data/mock-patients";
import { usePatients } from "@/components/patients/patient-store";
import { useTestOrders } from "@/components/laboratory/test-order-store";
import { ORDER_STATUS_BADGE } from "@/components/laboratory/test-order-details-dialog";
import type {
  LabSpecimen,
  OrderCollectionSummaryStatus,
  SpecimenCollectionStatus,
} from "@/types/specimen";

export const SPECIMEN_STATUS_BADGE: Record<
  SpecimenCollectionStatus,
  "warning" | "success" | "danger"
> = {
  Pending: "warning",
  Collected: "success",
  Rejected: "danger",
  "Recollection Required": "danger",
};

export const ORDER_COLLECTION_SUMMARY_BADGE: Record<
  OrderCollectionSummaryStatus,
  "warning" | "info" | "success" | "danger"
> = {
  Pending: "warning",
  "In Progress": "info",
  Collected: "success",
  "Recollection Required": "danger",
  Rejected: "danger",
};

export interface SpecimenDetailsDialogProps {
  specimen: LabSpecimen | null;
  onOpenChange: (open: boolean) => void;
}

export function SpecimenDetailsDialog({
  specimen,
  onOpenChange,
}: SpecimenDetailsDialogProps) {
  const { getPatientById } = usePatients();
  const { getOrderById } = useTestOrders();

  const patient = specimen ? getPatientById(specimen.patientId) : undefined;
  const order = specimen ? getOrderById(specimen.orderId) : undefined;

  const linkedTests = React.useMemo(() => {
    if (!specimen || !order) return [];
    const linkedSet = new Set(specimen.linkedTestIds);
    return order.orderedTests.filter((t) => linkedSet.has(t.testId));
  }, [specimen, order]);

  return (
    <Dialog open={specimen !== null} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>Specimen Details · {specimen?.specimenId}</DialogTitle>
            {specimen && (
              <>
                <Badge
                  variant={SPECIMEN_STATUS_BADGE[specimen.status]}
                  size="sm"
                  dot
                >
                  {specimen.status}
                </Badge>
                {specimen.finalized && (
                  <Badge variant="primary" size="sm">
                    <Lock className="size-3" aria-hidden="true" />
                    Finalized
                  </Badge>
                )}
              </>
            )}
          </div>
          <DialogDescription>
            Specimen collection metadata, linked order tests, and status history (mock data).
          </DialogDescription>
        </DialogHeader>

        {specimen && (
          <DialogBody className="space-y-4">
            {specimen.reason && (
              <Alert tone="danger" icon={<AlertTriangle aria-hidden="true" />}>
                <AlertTitle>{specimen.status} Reason</AlertTitle>
                <AlertDescription>{specimen.reason}</AlertDescription>
              </Alert>
            )}
            <div className="rounded border border-border-subtle p-3 text-xs">
              <span className="text-muted-foreground">Barcode status: </span>
              <Badge size="sm" variant={specimen.barcodePrintedAt ? "success" : specimen.barcodeValue ? "info" : "warning"}>
                {specimen.barcodePrintedAt ? "Printed" : specimen.barcodeValue ? "Generated" : "Not Generated"}
              </Badge>
              {specimen.barcodeValue && <p className="mt-1 font-mono">{specimen.barcodeValue}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Patient & Order Context */}
              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <User className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Patient &amp; Order Reference</span>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Patient</dt>
                    <dd className="font-medium text-foreground">
                      {patient?.fullName ?? "Unknown Patient"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Patient ID</dt>
                    <dd className="font-mono font-medium text-foreground">
                      {specimen.patientId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Demographics / Phone</dt>
                    <dd className="text-foreground text-right tabular-nums">
                      {patient
                        ? `${patient.age}y · ${patient.gender} · ${patient.phone}`
                        : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2 pt-1 border-t border-border-subtle">
                    <dt className="text-muted-foreground">Related Order ID</dt>
                    <dd className="font-mono font-medium text-foreground">
                      {specimen.orderId}
                    </dd>
                  </div>
                  {order && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">Order Status</dt>
                      <dd>
                        <Badge
                          variant={ORDER_STATUS_BADGE[order.orderStatus]}
                          size="sm"
                          dot
                        >
                          {order.orderStatus}
                        </Badge>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              {/* Specimen & Collection Metadata */}
              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <TestTube2 className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Specimen &amp; Collection</span>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Specimen Type</dt>
                    <dd className="font-medium text-foreground">
                      {specimen.specimenType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Container</dt>
                    <dd className="font-medium text-foreground text-right">
                      {specimen.collectionContainer}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Volume (Req / Col)</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {specimen.requiredVolume} / {specimen.collectedVolume ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Collected By</dt>
                    <dd className="text-foreground text-right">
                      {specimen.collectedBy ?? "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Location</dt>
                    <dd className="text-foreground text-right">
                      {specimen.collectionLocation ?? "—"}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Linked Tests */}
            <div className="rounded-md border border-border p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <FlaskConical className="size-3.5 text-primary" aria-hidden="true" />
                <span>Linked Tests ({linkedTests.length || specimen.linkedTestIds.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {linkedTests.length > 0
                  ? linkedTests.map((t) => (
                      <Badge key={t.testId} variant="outline" size="sm">
                        <span className="font-mono">{t.testCode}</span> · {t.testName}
                      </Badge>
                    ))
                  : specimen.linkedTestIds.map((id) => (
                      <Badge key={id} variant="outline" size="sm">
                        {id}
                      </Badge>
                    ))}
              </div>
              {specimen.collectionNotes && (
                <p className="pt-1 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">Notes: </span>
                  {specimen.collectionNotes}
                </p>
              )}
            </div>

            {/* Timestamps */}
            <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <div className="flex items-center gap-2 rounded-sm border border-border-subtle px-3 py-2">
                <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <div>
                  <span className="text-2xs text-muted-foreground block">
                    Collection Timestamp
                  </span>
                  <span className="font-mono font-medium text-foreground tabular-nums">
                    {specimen.collectionDate
                      ? `${formatDisplayDate(specimen.collectionDate)}${specimen.collectionTime ? ` · ${specimen.collectionTime}` : ""}`
                      : "Not collected yet"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-sm border border-border-subtle px-3 py-2">
                <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
                <div>
                  <span className="text-2xs text-muted-foreground block">
                    Last Updated
                  </span>
                  <span className="font-mono font-medium text-foreground tabular-nums">
                    {specimen.updatedAt ?? "Awaiting initial collection"}
                  </span>
                </div>
              </div>
            </div>
          </DialogBody>
        )}

        <DialogFooter className="sm:justify-between">
          {specimen ? (
            <Button variant="outline" size="sm" asChild>
              <Link href={`/patients/${encodeURIComponent(specimen.patientId)}`}>
                <User aria-hidden="true" />
                View Patient
              </Link>
            </Button>
          ) : (
            <span />
          )}
          <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
