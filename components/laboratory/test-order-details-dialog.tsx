"use client";

import * as React from "react";
import Link from "next/link";
import {
  Ban,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  FlaskConical,
  Printer,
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
  Separator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  useToast,
} from "@/components/ui";
import { formatCurrencyINR } from "@/data/mock-patient-profiles";
import { usePatients } from "@/components/patients/patient-store";
import type {
  LabTestOrder,
  OrderPaymentStatus,
  TestOrderStatus,
} from "@/types/test-order";

export const ORDER_STATUS_BADGE: Record<
  TestOrderStatus,
  "neutral" | "primary" | "danger"
> = {
  Draft: "neutral",
  Confirmed: "primary",
  Cancelled: "danger",
};

export const PAYMENT_STATUS_BADGE: Record<
  OrderPaymentStatus,
  "danger" | "warning" | "success"
> = {
  Unpaid: "danger",
  "Partially Paid": "warning",
  Paid: "success",
};

export interface TestOrderDetailsDialogProps {
  order: LabTestOrder | null;
  onOpenChange: (open: boolean) => void;
  onConfirmDraft?: (order: LabTestOrder) => void;
  onRequestCancel?: (order: LabTestOrder) => void;
}

export function TestOrderDetailsDialog({
  order,
  onOpenChange,
  onConfirmDraft,
  onRequestCancel,
}: TestOrderDetailsDialogProps) {
  const { getPatientById } = usePatients();
  const { toast } = useToast();

  const patient = order ? getPatientById(order.patientId) : undefined;

  return (
    <Dialog open={order !== null} onOpenChange={onOpenChange}>
      <DialogContent size="lg">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>Test Order · {order?.orderId}</DialogTitle>
            {order && (
              <>
                <Badge
                  variant={ORDER_STATUS_BADGE[order.orderStatus]}
                  size="sm"
                  dot
                >
                  {order.orderStatus}
                </Badge>
                <Badge
                  variant={PAYMENT_STATUS_BADGE[order.paymentStatus]}
                  size="sm"
                  dot
                >
                  {order.paymentStatus}
                </Badge>
              </>
            )}
          </div>
          <DialogDescription>
            Created {order?.createdAt} · Snapshots preserve order-time test names and prices.
          </DialogDescription>
        </DialogHeader>

        {order && (
          <DialogBody className="space-y-4">
            {order.orderStatus === "Cancelled" && (
              <Alert tone="danger">
                <AlertTitle>Order Cancelled</AlertTitle>
                <AlertDescription>
                  {order.notes ?? "This order was cancelled and will not proceed to collection."}
                </AlertDescription>
              </Alert>
            )}

            {/* Patient & Order Metadata */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <User className="size-3.5 text-primary" aria-hidden="true" />
                    Patient Details
                  </span>
                  <Link
                    href={`/patients/${encodeURIComponent(order.patientId)}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Profile
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </Link>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Name</dt>
                    <dd className="font-medium text-foreground">
                      {patient?.fullName ?? "Unknown Patient"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Patient ID</dt>
                    <dd className="font-mono font-medium text-foreground">
                      {order.patientId}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Age / Gender</dt>
                    <dd className="text-foreground tabular-nums">
                      {patient ? `${patient.age} yrs · ${patient.gender}` : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="font-mono text-foreground tabular-nums">
                      {patient?.phone ?? "—"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <CreditCard className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Payment &amp; Timestamps</span>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Created At</dt>
                    <dd className="inline-flex items-center gap-1 font-mono text-foreground tabular-nums">
                      <Clock className="size-3 text-muted-foreground" aria-hidden="true" />
                      {order.createdAt}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Payment Method</dt>
                    <dd className="font-medium text-foreground">
                      {order.paymentMethod}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Amount Paid</dt>
                    <dd className="font-mono font-medium text-success-text tabular-nums">
                      {formatCurrencyINR(order.amountPaid)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Outstanding Balance</dt>
                    <dd
                      className={
                        order.remainingBalance > 0
                          ? "font-mono font-semibold text-danger-text tabular-nums"
                          : "font-mono text-muted-foreground tabular-nums"
                      }
                    >
                      {formatCurrencyINR(order.remainingBalance)}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Ordered Tests Snapshot Table */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <FlaskConical className="size-3.5 text-primary" aria-hidden="true" />
                <span>Ordered Tests ({order.orderedTests.length})</span>
              </div>

              <Table density="compact">
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Test Name</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Specimen</TableHead>
                    <TableHead>TAT</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.orderedTests.map((test) => (
                    <TableRow key={test.testId}>
                      <TableCell
                        density="compact"
                        className="font-mono text-xs font-medium text-foreground whitespace-nowrap"
                      >
                        {test.testCode}
                      </TableCell>
                      <TableCell density="compact" className="font-medium text-foreground">
                        {test.testName}
                      </TableCell>
                      <TableCell density="compact" className="text-xs text-muted-foreground">
                        {test.departmentName}
                      </TableCell>
                      <TableCell density="compact" className="text-xs text-foreground-secondary">
                        {test.specimenType}
                      </TableCell>
                      <TableCell
                        density="compact"
                        className="font-mono text-xs text-muted-foreground tabular-nums"
                      >
                        {test.tatDisplay}
                      </TableCell>
                      <TableCell
                        density="compact"
                        className="text-right font-mono text-xs font-medium text-foreground tabular-nums"
                      >
                        {formatCurrencyINR(test.unitPrice)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Financial Totals */}
            <div className="rounded-md border border-border-subtle bg-surface-subtle/40 p-3.5">
              <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div>
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                    {formatCurrencyINR(order.subtotal)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">
                    Discount{" "}
                    {order.discountType === "percent" && order.discountValue > 0
                      ? `(${order.discountValue}%)`
                      : ""}
                  </dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                    −{formatCurrencyINR(order.discountAmount)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Additional Charges</dt>
                  <dd className="mt-0.5 font-mono font-medium text-foreground tabular-nums">
                    +{formatCurrencyINR(order.additionalCharges)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Total Amount</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-foreground tabular-nums">
                    {formatCurrencyINR(order.totalAmount)}
                  </dd>
                </div>
              </dl>
              {order.notes && order.orderStatus !== "Cancelled" && (
                <>
                  <Separator className="my-2.5" />
                  <p className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">Notes: </span>
                    {order.notes}
                  </p>
                </>
              )}
            </div>
          </DialogBody>
        )}

        <DialogFooter className="sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {order && (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/patients/${encodeURIComponent(order.patientId)}`}>
                  <User aria-hidden="true" />
                  View Patient
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                toast({
                  tone: "info",
                  title: "Print Order Summary (Preview)",
                  description: `Prepared mock requisition slip for ${order?.orderId}.`,
                })
              }
            >
              <Printer aria-hidden="true" />
              Print Order Summary
            </Button>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            {order && order.orderStatus !== "Cancelled" && onRequestCancel && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onRequestCancel(order)}
              >
                <Ban aria-hidden="true" />
                Cancel Order
              </Button>
            )}
            {order && order.orderStatus === "Draft" && onConfirmDraft && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onConfirmDraft(order)}
              >
                <Check aria-hidden="true" />
                Confirm Order
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
