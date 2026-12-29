"use client";

import * as React from "react";
import {
  AlertTriangle,
  Check,
  Edit3,
  Eye,
  FlaskConical,
  Lock,
  RotateCcw,
  Split,
  TestTube2,
  XCircle,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FormField,
  Input,
  Textarea,
  useToast,
} from "@/components/ui";
import { MOCK_TODAY_ISO } from "@/data/mock-patients";
import { usePatients } from "@/components/patients/patient-store";
import { useSpecimens } from "@/components/laboratory/specimen-store";
import {
  ORDER_COLLECTION_SUMMARY_BADGE,
  SPECIMEN_STATUS_BADGE,
  SpecimenDetailsDialog,
} from "@/components/laboratory/specimen-details-dialog";
import { ORDER_STATUS_BADGE } from "@/components/laboratory/test-order-details-dialog";
import {
  deriveOrderCollectionStatus,
  validateCollectionForm,
  validateStatusReason,
  type CollectionFormErrors,
  type CollectionFormValues,
} from "@/lib/specimen-validation";
import type { LabSpecimen } from "@/types/specimen";
import type { LabTestOrder } from "@/types/test-order";

type ActivePanel =
  | { specimenId: string; mode: "collect" }
  | { specimenId: string; mode: "reject" | "recollection" }
  | null;

export interface OrderCollectionDialogProps {
  order: LabTestOrder | null;
  onOpenChange: (open: boolean) => void;
}

export function OrderCollectionDialog({
  order,
  onOpenChange,
}: OrderCollectionDialogProps) {
  const { toast } = useToast();
  const { getPatientById } = usePatients();
  const {
    getSpecimensByOrderId,
    recordSpecimenCollection,
    finalizeSpecimenCollection,
    updateSpecimenWithReason,
    splitSpecimenTest,
  } = useSpecimens();

  const [activePanel, setActivePanel] = React.useState<ActivePanel>(null);
  const [formValues, setFormValues] = React.useState<CollectionFormValues>({
    collectedVolume: "",
    collectionDate: MOCK_TODAY_ISO,
    collectionTime: "10:00",
    collectedBy: "",
    collectionLocation: "",
    collectionNotes: "",
  });
  const [formErrors, setFormErrors] = React.useState<CollectionFormErrors>({});
  const [reasonInput, setReasonInput] = React.useState("");
  const [reasonError, setReasonError] = React.useState<string | undefined>(undefined);

  const [previewSpecimen, setPreviewSpecimen] = React.useState<LabSpecimen | null>(
    null
  );
  const [finalizeTarget, setFinalizeTarget] = React.useState<LabSpecimen | null>(
    null
  );

  // Reset inline panel when switching orders
  const [prevOrderId, setPrevOrderId] = React.useState(order?.orderId ?? "");
  if ((order?.orderId ?? "") !== prevOrderId) {
    setPrevOrderId(order?.orderId ?? "");
    setActivePanel(null);
    setFormErrors({});
    setReasonInput("");
    setReasonError(undefined);
    setPreviewSpecimen(null);
    setFinalizeTarget(null);
  }

  const patient = order ? getPatientById(order.patientId) : undefined;
  const orderSpecimens = order ? getSpecimensByOrderId(order.orderId) : [];
  const overallCollectionStatus = deriveOrderCollectionStatus(orderSpecimens);

  const openCollectForm = (specimen: LabSpecimen) => {
    setActivePanel({ specimenId: specimen.id, mode: "collect" });
    setFormValues({
      collectedVolume: specimen.collectedVolume ?? specimen.requiredVolume,
      collectionDate: specimen.collectionDate ?? MOCK_TODAY_ISO,
      collectionTime: specimen.collectionTime ?? "10:00",
      collectedBy: specimen.collectedBy ?? "N. Kulkarni (Phlebotomy)",
      collectionLocation: specimen.collectionLocation ?? "Phlebotomy Bay 1",
      collectionNotes: specimen.collectionNotes ?? "",
    });
    setFormErrors({});
    setReasonError(undefined);
  };

  const openReasonPanel = (
    specimen: LabSpecimen,
    mode: "reject" | "recollection"
  ) => {
    setActivePanel({ specimenId: specimen.id, mode });
    setReasonInput(specimen.reason ?? "");
    setReasonError(undefined);
    setFormErrors({});
  };

  const handleSubmitCollection = (
    e: React.FormEvent<HTMLFormElement>,
    specimen: LabSpecimen
  ) => {
    e.preventDefault();
    const errs = validateCollectionForm(formValues);
    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }
    recordSpecimenCollection(specimen.id, specimen.orderId, formValues);
    setActivePanel(null);
    toast({
      tone: "success",
      title: `Specimen ${specimen.specimenId} marked Collected`,
      description:
        "You can still edit details before finalizing the specimen collection.",
    });
  };

  const handleSubmitReason = (
    e: React.FormEvent<HTMLFormElement>,
    specimen: LabSpecimen,
    status: "Rejected" | "Recollection Required"
  ) => {
    e.preventDefault();
    const err = validateStatusReason(reasonInput);
    if (err) {
      setReasonError(err);
      return;
    }
    updateSpecimenWithReason(specimen.id, specimen.orderId, status, reasonInput);
    setActivePanel(null);
    toast({
      tone: "warning",
      title: `${specimen.specimenId} marked ${status}`,
      description: reasonInput.trim(),
    });
  };

  const handleConfirmFinalize = () => {
    if (!finalizeTarget) return;
    const target = finalizeTarget;
    finalizeSpecimenCollection(target.id, target.orderId);
    setFinalizeTarget(null);
    if (activePanel?.specimenId === target.id) {
      setActivePanel(null);
    }
    toast({
      tone: "success",
      title: `Collection finalized · ${target.specimenId}`,
      description: "Collection details are now locked and ready for sample tracking.",
    });
  };

  const handleSplit = (specimen: LabSpecimen, testId: string, testName: string) => {
    const created = splitSpecimenTest(specimen.id, specimen.orderId, testId);
    if (created) {
      toast({
        tone: "info",
        title: `Split into separate specimen ${created.specimenId}`,
        description: `${testName} now requires its own specimen draw.`,
      });
    }
  };

  return (
    <>
      <Dialog open={order !== null} onOpenChange={onOpenChange}>
        <DialogContent size="xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2">
              <DialogTitle>Sample Collection · {order?.orderId}</DialogTitle>
              {order && (
                <>
                  <Badge
                    variant={ORDER_STATUS_BADGE[order.orderStatus]}
                    size="sm"
                    dot
                  >
                    Order: {order.orderStatus}
                  </Badge>
                  <Badge
                    variant={ORDER_COLLECTION_SUMMARY_BADGE[overallCollectionStatus]}
                    size="sm"
                    dot
                  >
                    Collection: {overallCollectionStatus}
                  </Badge>
                </>
              )}
            </div>
            <DialogDescription>
              Record specimen collection details, split compatible test groups if required, or flag rejections/recollections.
            </DialogDescription>
          </DialogHeader>

          {order && (
            <DialogBody className="space-y-4">
              {/* Patient Header Strip */}
              <div className="flex flex-col gap-2 rounded-md border border-border-subtle bg-surface-subtle/60 px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-foreground">
                    {patient?.fullName ?? "Unknown Patient"}{" "}
                    <span className="font-mono text-xs font-normal text-muted-foreground">
                      ({order.patientId})
                    </span>
                  </p>
                  <p className="text-muted-foreground tabular-nums">
                    {patient ? `${patient.age} yrs · ${patient.gender} · ${patient.phone}` : ""}
                  </p>
                </div>
                <div className="text-xs text-muted-foreground tabular-nums">
                  {orderSpecimens.length}{" "}
                  {orderSpecimens.length === 1 ? "specimen" : "specimens"} required for{" "}
                  {order.orderedTests.length}{" "}
                  {order.orderedTests.length === 1 ? "test" : "tests"}
                </div>
              </div>

              {/* Specimens List */}
              <div className="space-y-3.5">
                {orderSpecimens.map((specimen) => {
                  const isPanelCollect =
                    activePanel?.specimenId === specimen.id &&
                    activePanel.mode === "collect";
                  const isPanelReason =
                    activePanel?.specimenId === specimen.id &&
                    (activePanel.mode === "reject" ||
                      activePanel.mode === "recollection");
                  const linkedTests = order.orderedTests.filter((t) =>
                    specimen.linkedTestIds.includes(t.testId)
                  );
                  const canEditCollection = !specimen.finalized;

                  return (
                    <Card key={specimen.id} className="overflow-hidden">
                      <CardHeader className="flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between py-3.5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground">
                              <TestTube2
                                className="size-3.5 text-primary"
                                aria-hidden="true"
                              />
                              {specimen.specimenId}
                            </span>
                            <CardTitle className="text-sm">
                              {specimen.specimenType}
                            </CardTitle>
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
                          </div>
                          <CardDescription>
                            {specimen.collectionContainer} · Min. Required:{" "}
                            <span className="font-mono font-medium text-foreground">
                              {specimen.requiredVolume}
                            </span>
                          </CardDescription>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setPreviewSpecimen(specimen)}
                          >
                            <Eye aria-hidden="true" />
                            Details
                          </Button>

                          {canEditCollection && (
                            <Button
                              type="button"
                              size="sm"
                              variant={
                                specimen.status === "Collected" ? "outline" : "primary"
                              }
                              onClick={() => openCollectForm(specimen)}
                            >
                              {specimen.status === "Collected" ? (
                                <>
                                  <Edit3 aria-hidden="true" />
                                  Edit Details
                                </>
                              ) : (
                                <>
                                  <Check aria-hidden="true" />
                                  Mark Collected
                                </>
                              )}
                            </Button>
                          )}

                          {specimen.status === "Collected" && !specimen.finalized && (
                            <Button
                              type="button"
                              size="sm"
                              variant="primary"
                              onClick={() => setFinalizeTarget(specimen)}
                            >
                              <Lock aria-hidden="true" />
                              Finalize
                            </Button>
                          )}

                          {!specimen.finalized && (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  openReasonPanel(specimen, "recollection")
                                }
                              >
                                <RotateCcw aria-hidden="true" />
                                Recollect
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                onClick={() => openReasonPanel(specimen, "reject")}
                              >
                                <XCircle aria-hidden="true" />
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-3 py-3.5">
                        {/* Linked Tests */}
                        <div className="space-y-1.5">
                          <p className="flex items-center gap-1.5 text-2xs font-semibold uppercase tracking-wide text-muted-foreground">
                            <FlaskConical className="size-3" aria-hidden="true" />
                            Linked Compatible Tests ({linkedTests.length})
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {linkedTests.map((t, idx) => (
                              <div
                                key={t.testId}
                                className="inline-flex items-center gap-1.5 rounded-sm border border-border bg-surface-subtle/60 px-2 py-1 text-xs"
                              >
                                <span className="font-mono font-medium text-primary">
                                  {t.testCode}
                                </span>
                                <span className="text-foreground">{t.testName}</span>
                                {linkedTests.length > 1 &&
                                  idx > 0 &&
                                  specimen.status === "Pending" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSplit(specimen, t.testId, t.testName)
                                      }
                                      title="Split into separate specimen"
                                      className="ml-1 inline-flex items-center gap-0.5 rounded-xs border border-border bg-surface px-1.5 py-0.5 text-2xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
                                    >
                                      <Split className="size-2.5" aria-hidden="true" />
                                      Split
                                    </button>
                                  )}
                              </div>
                            ))}
                          </div>
                        </div>

                        {specimen.collectionInstructions && (
                          <p className="text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                              Instructions:{" "}
                            </span>
                            {specimen.collectionInstructions}
                          </p>
                        )}

                        {specimen.reason && !isPanelReason && (
                          <Alert tone="danger" icon={<AlertTriangle aria-hidden="true" />}>
                            <AlertTitle>{specimen.status}</AlertTitle>
                            <AlertDescription>{specimen.reason}</AlertDescription>
                          </Alert>
                        )}

                        {specimen.status === "Collected" && !isPanelCollect && (
                          <div className="grid grid-cols-2 gap-2 rounded-sm border border-border-subtle bg-surface-subtle/40 p-2.5 text-xs sm:grid-cols-4">
                            <div>
                              <span className="text-2xs text-muted-foreground block">
                                Collected Volume
                              </span>
                              <span className="font-mono font-medium text-foreground tabular-nums">
                                {specimen.collectedVolume}
                              </span>
                            </div>
                            <div>
                              <span className="text-2xs text-muted-foreground block">
                                Date &amp; Time
                              </span>
                              <span className="font-mono font-medium text-foreground tabular-nums">
                                {specimen.collectionDate} · {specimen.collectionTime}
                              </span>
                            </div>
                            <div>
                              <span className="text-2xs text-muted-foreground block">
                                Collected By
                              </span>
                              <span className="font-medium text-foreground">
                                {specimen.collectedBy}
                              </span>
                            </div>
                            <div>
                              <span className="text-2xs text-muted-foreground block">
                                Location
                              </span>
                              <span className="text-foreground">
                                {specimen.collectionLocation ?? "—"}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Inline Panel 1: Record / Edit Collection Details */}
                        {isPanelCollect && (
                          <form
                            onSubmit={(e) => handleSubmitCollection(e, specimen)}
                            noValidate
                            className="space-y-3 rounded-md border border-primary-muted bg-primary-subtle/30 p-3.5"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold text-foreground">
                                {specimen.status === "Collected"
                                  ? "Correct Collection Details"
                                  : "Record Collection Details"}
                              </h4>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setActivePanel(null)}
                              >
                                Cancel
                              </Button>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                              <FormField
                                label="Collected Volume"
                                required
                                error={formErrors.collectedVolume}
                              >
                                <Input
                                  size="sm"
                                  placeholder={specimen.requiredVolume}
                                  value={formValues.collectedVolume}
                                  onChange={(e) => {
                                    setFormValues((p) => ({
                                      ...p,
                                      collectedVolume: e.target.value,
                                    }));
                                    setFormErrors((p) => ({
                                      ...p,
                                      collectedVolume: undefined,
                                    }));
                                  }}
                                  error={Boolean(formErrors.collectedVolume)}
                                  className="font-mono tabular-nums"
                                />
                              </FormField>

                              <FormField
                                label="Collection Date"
                                required
                                error={formErrors.collectionDate}
                              >
                                <Input
                                  size="sm"
                                  type="date"
                                  max={MOCK_TODAY_ISO}
                                  value={formValues.collectionDate}
                                  onChange={(e) => {
                                    setFormValues((p) => ({
                                      ...p,
                                      collectionDate: e.target.value,
                                    }));
                                    setFormErrors((p) => ({
                                      ...p,
                                      collectionDate: undefined,
                                    }));
                                  }}
                                  error={Boolean(formErrors.collectionDate)}
                                  className="tabular-nums"
                                />
                              </FormField>

                              <FormField
                                label="Collection Time"
                                required
                                error={formErrors.collectionTime}
                              >
                                <Input
                                  size="sm"
                                  type="time"
                                  value={formValues.collectionTime}
                                  onChange={(e) => {
                                    setFormValues((p) => ({
                                      ...p,
                                      collectionTime: e.target.value,
                                    }));
                                    setFormErrors((p) => ({
                                      ...p,
                                      collectionTime: undefined,
                                    }));
                                  }}
                                  error={Boolean(formErrors.collectionTime)}
                                  className="tabular-nums"
                                />
                              </FormField>

                              <FormField
                                label="Collected By"
                                required
                                error={formErrors.collectedBy}
                              >
                                <Input
                                  size="sm"
                                  placeholder="Phlebotomist name"
                                  value={formValues.collectedBy}
                                  onChange={(e) => {
                                    setFormValues((p) => ({
                                      ...p,
                                      collectedBy: e.target.value,
                                    }));
                                    setFormErrors((p) => ({
                                      ...p,
                                      collectedBy: undefined,
                                    }));
                                  }}
                                  error={Boolean(formErrors.collectedBy)}
                                />
                              </FormField>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <FormField label="Collection Location (optional)">
                                <Input
                                  size="sm"
                                  placeholder="e.g. Phlebotomy Bay 1 / Home Visit"
                                  value={formValues.collectionLocation}
                                  onChange={(e) =>
                                    setFormValues((p) => ({
                                      ...p,
                                      collectionLocation: e.target.value,
                                    }))
                                  }
                                />
                              </FormField>

                              <FormField label="Collection Notes (optional)">
                                <Input
                                  size="sm"
                                  placeholder="e.g. Fasting verified, smooth draw"
                                  value={formValues.collectionNotes}
                                  onChange={(e) =>
                                    setFormValues((p) => ({
                                      ...p,
                                      collectionNotes: e.target.value,
                                    }))
                                  }
                                />
                              </FormField>
                            </div>

                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setActivePanel(null)}
                              >
                                Cancel
                              </Button>
                              <Button type="submit" size="sm" variant="primary">
                                <Check aria-hidden="true" />
                                {specimen.status === "Collected"
                                  ? "Save Changes"
                                  : "Save & Mark Collected"}
                              </Button>
                            </div>
                          </form>
                        )}

                        {/* Inline Panel 2: Rejection / Recollection Reason */}
                        {isPanelReason && (
                          <form
                            onSubmit={(e) =>
                              handleSubmitReason(
                                e,
                                specimen,
                                activePanel.mode === "reject"
                                  ? "Rejected"
                                  : "Recollection Required"
                              )
                            }
                            noValidate
                            className="space-y-3 rounded-md border border-danger-border bg-danger-bg/40 p-3.5"
                          >
                            <div className="flex items-center justify-between">
                              <h4 className="text-xs font-semibold text-danger-text">
                                {activePanel.mode === "reject"
                                  ? "Reject Specimen (Reason Required)"
                                  : "Mark Recollection Required (Reason Required)"}
                              </h4>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                onClick={() => setActivePanel(null)}
                              >
                                Cancel
                              </Button>
                            </div>

                            <FormField
                              label={
                                activePanel.mode === "reject"
                                  ? "Rejection Reason"
                                  : "Recollection Reason"
                              }
                              required
                              error={reasonError}
                            >
                              <Textarea
                                placeholder="Describe specimen issue (e.g. hemolyzed, insufficient volume, mislabeled, clotted)..."
                                value={reasonInput}
                                onChange={(e) => {
                                  setReasonInput(e.target.value);
                                  setReasonError(undefined);
                                }}
                                error={Boolean(reasonError)}
                                className="min-h-[68px]"
                              />
                            </FormField>

                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setActivePanel(null)}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="submit"
                                size="sm"
                                variant="destructive"
                              >
                                {activePanel.mode === "reject"
                                  ? "Confirm Rejection"
                                  : "Confirm Recollection"}
                              </Button>
                            </div>
                          </form>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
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

      <SpecimenDetailsDialog
        specimen={previewSpecimen}
        onOpenChange={(open) => !open && setPreviewSpecimen(null)}
      />

      <ConfirmDialog
        open={finalizeTarget !== null}
        onOpenChange={(open) => !open && setFinalizeTarget(null)}
        tone="primary"
        title={`Finalize specimen ${finalizeTarget?.specimenId}?`}
        description="Finalizing confirms collection details are accurate and locks them from accidental modification."
        confirmLabel="Finalize Collection"
        onConfirm={handleConfirmFinalize}
      />
    </>
  );
}
