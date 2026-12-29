"use client";

import * as React from "react";
import {
  Clock,
  Edit3,
  FlaskConical,
  IndianRupee,
  Power,
  TestTube2,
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
  EmptyState,
  Separator,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { formatCurrencyINR } from "@/data/mock-patient-profiles";
import { formatDisplayDate } from "@/data/mock-patients";
import { formatReferenceRule } from "@/lib/test-catalogue-validation";
import type { LabTestDefinition } from "@/types/test-catalogue";

export interface TestDetailsDialogProps {
  test: LabTestDefinition | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (test: LabTestDefinition) => void;
  onToggleStatus: (test: LabTestDefinition) => void;
}

export function TestDetailsDialog({
  test,
  onOpenChange,
  onEdit,
  onToggleStatus,
}: TestDetailsDialogProps) {
  return (
    <Dialog open={test !== null} onOpenChange={onOpenChange}>
      <DialogContent size="xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle>{test?.testName}</DialogTitle>
            {test && (
              <>
                <Badge variant="outline" size="sm" className="font-mono">
                  {test.testCode}
                </Badge>
                <Badge
                  variant={test.status === "Active" ? "success" : "neutral"}
                  size="sm"
                  dot
                >
                  {test.status}
                </Badge>
              </>
            )}
          </div>
          <DialogDescription>
            {test?.departmentName} · {test?.category} · Last updated{" "}
            {test ? formatDisplayDate(test.updatedAt) : ""}
          </DialogDescription>
        </DialogHeader>

        {test && (
          <DialogBody className="space-y-5">
            <Alert tone="info">
              <AlertTitle>Configurable Laboratory Demonstration Data</AlertTitle>
              <AlertDescription>
                Reference ranges and critical thresholds shown here are configurable
                laboratory defaults for demonstration only—not universal medical advice.
              </AlertDescription>
            </Alert>

            {test.description && (
              <p className="text-sm leading-relaxed text-foreground-secondary">
                {test.description}
              </p>
            )}

            {/* Specimen, Pricing & Processing Summary */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <TestTube2 className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Specimen Requirements</span>
                </div>
                <dl className="space-y-1.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Specimen Type</dt>
                    <dd className="font-medium text-foreground text-right">
                      {test.specimenType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Container</dt>
                    <dd className="font-medium text-foreground text-right">
                      {test.collectionContainer}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Min. Volume</dt>
                    <dd className="font-mono font-medium text-foreground tabular-nums">
                      {test.minSampleVolume}
                    </dd>
                  </div>
                  <div className="pt-1 border-t border-border-subtle">
                    <dt className="text-muted-foreground">Collection Instructions</dt>
                    <dd className="mt-0.5 text-foreground-secondary">
                      {test.collectionInstructions}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Storage &amp; Stability</dt>
                    <dd className="mt-0.5 text-foreground-secondary">
                      {test.storageInstructions}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-md border border-border-subtle bg-surface-subtle/50 p-4 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <IndianRupee className="size-3.5 text-primary" aria-hidden="true" />
                  <span>Pricing &amp; Processing</span>
                </div>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Standard Price</dt>
                    <dd className="font-mono text-sm font-semibold text-foreground tabular-nums">
                      {formatCurrencyINR(test.price)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Expected Turnaround (TAT)</dt>
                    <dd className="inline-flex items-center gap-1 font-mono font-medium text-foreground tabular-nums">
                      <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />
                      {test.tatDisplay}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Priority Availability</dt>
                    <dd>
                      <Badge
                        variant={
                          test.priorityAvailability === "Normal & Urgent"
                            ? "primary"
                            : "outline"
                        }
                        size="sm"
                      >
                        {test.priorityAvailability}
                      </Badge>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Department</dt>
                    <dd className="font-medium text-foreground">
                      {test.departmentName}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <Separator />

            {/* Configured Parameters & Reference Ranges */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <FlaskConical className="size-4 text-primary" aria-hidden="true" />
                  <span>
                    Configured Parameters ({test.parameters.length})
                  </span>
                </div>
              </div>

              {test.parameters.length === 0 ? (
                <EmptyState
                  compact
                  title="No parameters configured"
                  description="Edit this test to define result parameters and reference ranges."
                />
              ) : (
                <Table density="compact">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>Code</TableHead>
                      <TableHead>Parameter Name</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Configured Reference Ranges</TableHead>
                      <TableHead>Critical Bounds</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...test.parameters]
                      .sort((a, b) => a.displayOrder - b.displayOrder)
                      .map((param) => (
                        <TableRow key={param.id}>
                          <TableCell
                            density="compact"
                            className="font-mono text-xs text-muted-foreground tabular-nums"
                          >
                            {param.displayOrder}
                          </TableCell>
                          <TableCell
                            density="compact"
                            className="font-mono text-xs font-medium text-foreground whitespace-nowrap"
                          >
                            {param.code}
                          </TableCell>
                          <TableCell density="compact" className="font-medium text-foreground">
                            {param.name}
                          </TableCell>
                          <TableCell density="compact">
                            <Badge variant="outline" size="sm">
                              {param.dataType}
                            </Badge>
                          </TableCell>
                          <TableCell
                            density="compact"
                            className="font-mono text-xs text-foreground-secondary"
                          >
                            {param.unit || "—"}
                          </TableCell>
                          <TableCell density="compact">
                            {param.referenceRanges.length === 0 ? (
                              <span className="text-xs text-muted-foreground">
                                No range configured
                              </span>
                            ) : (
                              <ul className="space-y-0.5 text-xs text-foreground-secondary tabular-nums">
                                {param.referenceRanges.map((rule) => (
                                  <li key={rule.id}>
                                    {formatReferenceRule(
                                      rule,
                                      param.dataType,
                                      param.unit
                                    )}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </TableCell>
                          <TableCell
                            density="compact"
                            className="font-mono text-xs text-muted-foreground whitespace-nowrap tabular-nums"
                          >
                            {param.criticalLow || param.criticalHigh
                              ? [
                                  param.criticalLow ? `Low < ${param.criticalLow}` : null,
                                  param.criticalHigh ? `High > ${param.criticalHigh}` : null,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")
                              : "—"}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </DialogBody>
        )}

        <DialogFooter className="sm:justify-between">
          {test ? (
            <Button
              variant="outline"
              onClick={() => onToggleStatus(test)}
            >
              <Power aria-hidden="true" />
              {test.status === "Active" ? "Deactivate Test" : "Activate Test"}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            {test && (
              <Button
                variant="primary"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(test);
                }}
              >
                <Edit3 aria-hidden="true" />
                Edit Test
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
