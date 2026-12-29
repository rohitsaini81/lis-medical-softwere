"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Clock,
  FlaskConical,
  Plus,
  Save,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  FormField,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Textarea,
  useToast,
} from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout";
import { formatCurrencyINR } from "@/data/mock-patient-profiles";
import { PatientRegistrationDialog } from "@/components/patients/patient-registration-dialog";
import { usePatients } from "@/components/patients/patient-store";
import { useTestCatalogue } from "@/components/laboratory/test-catalogue-store";
import { useTestOrders } from "@/components/laboratory/test-order-store";
import { getPatientInitials } from "@/lib/patient-validation";
import {
  buildLabTestOrder,
  calculateOrderTotals,
  toOrderedTestSnapshot,
  validateCreateOrderForm,
  type CreateOrderValidationErrors,
} from "@/lib/test-order-validation";
import type {
  OrderDiscountType,
  OrderPaymentMethod,
  OrderPaymentStatus,
  OrderedTestSnapshot,
  TestOrderStatus,
} from "@/types/test-order";
import type { LabTestDefinition } from "@/types/test-catalogue";

function normalizePhone(value: string): string {
  return value.replace(/[\s\-()+]/g, "").toLowerCase();
}

export function CreateTestOrderView() {
  const router = useRouter();
  const { toast } = useToast();
  const { patients, getPatientById } = usePatients();
  const { departments, tests } = useTestCatalogue();
  const { orders, addOrder } = useTestOrders();

  // Section A: Patient selection state
  const [patientQuery, setPatientQuery] = React.useState("");
  const [selectedPatientId, setSelectedPatientId] = React.useState("");
  const [registerModalOpen, setRegisterModalOpen] = React.useState(false);

  // Section B: Test catalogue search & selection state
  const [testQuery, setTestQuery] = React.useState("");
  const [departmentFilter, setDepartmentFilter] = React.useState("all");
  const [selectedTests, setSelectedTests] = React.useState<OrderedTestSnapshot[]>([]);

  // Section C & D: Summary, discount, payment state
  const [discountType, setDiscountType] = React.useState<OrderDiscountType>("fixed");
  const [discountValueInput, setDiscountValueInput] = React.useState("0");
  const [additionalChargesInput, setAdditionalChargesInput] = React.useState("0");
  const [paymentStatus, setPaymentStatus] = React.useState<OrderPaymentStatus>("Unpaid");
  const [amountPaidInput, setAmountPaidInput] = React.useState("0");
  const [paymentMethod, setPaymentMethod] = React.useState<OrderPaymentMethod>("Cash");
  const [notes, setNotes] = React.useState("");
  const [errors, setErrors] = React.useState<CreateOrderValidationErrors>({});

  const selectedPatient = selectedPatientId
    ? getPatientById(selectedPatientId)
    : undefined;

  const matchingPatients = React.useMemo(() => {
    const raw = patientQuery.trim().toLowerCase();
    const phoneQ = normalizePhone(patientQuery);
    return patients
      .filter((p) => {
        if (!raw) return true;
        return (
          p.fullName.toLowerCase().includes(raw) ||
          p.patientId.toLowerCase().includes(raw) ||
          p.phone.toLowerCase().includes(raw) ||
          (phoneQ.length > 0 && normalizePhone(p.phone).includes(phoneQ))
        );
      })
      .slice(0, 6);
  }, [patients, patientQuery]);

  const activeCatalogueTests = React.useMemo(
    () => tests.filter((t) => t.status === "Active"),
    [tests]
  );

  const filteredCatalogueTests = React.useMemo(() => {
    const q = testQuery.trim().toLowerCase();
    return activeCatalogueTests.filter((t) => {
      const matchesDept =
        departmentFilter === "all" || t.departmentId === departmentFilter;
      const matchesQuery =
        !q ||
        t.testName.toLowerCase().includes(q) ||
        t.testCode.toLowerCase().includes(q) ||
        t.departmentName.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });
  }, [activeCatalogueTests, testQuery, departmentFilter]);

  const selectedTestIds = React.useMemo(
    () => new Set(selectedTests.map((t) => t.testId)),
    [selectedTests]
  );

  const discountVal = Number(discountValueInput) || 0;
  const chargesVal = Number(additionalChargesInput) || 0;
  const totals = React.useMemo(
    () =>
      calculateOrderTotals(
        selectedTests,
        discountType,
        discountVal,
        chargesVal
      ),
    [selectedTests, discountType, discountVal, chargesVal]
  );

  // Keep Paid amount aligned automatically when status is Paid
  const effectiveAmountPaidInput =
    paymentStatus === "Paid"
      ? String(totals.totalAmount)
      : paymentStatus === "Unpaid"
        ? "0"
        : amountPaidInput;

  const parsedPaid = Number(effectiveAmountPaidInput) || 0;
  const remainingBalance = Math.max(0, totals.totalAmount - parsedPaid);

  const handleAddTest = (test: LabTestDefinition) => {
    if (selectedTestIds.has(test.id)) return;
    setSelectedTests((prev) => [...prev, toOrderedTestSnapshot(test)]);
    setErrors((prev) => ({ ...prev, orderedTests: undefined }));
  };

  const handleRemoveTest = (testId: string) => {
    setSelectedTests((prev) => prev.filter((t) => t.testId !== testId));
  };

  const handlePaymentStatusChange = (nextStatus: OrderPaymentStatus) => {
    setPaymentStatus(nextStatus);
    if (nextStatus === "Paid") {
      setAmountPaidInput(String(totals.totalAmount));
    } else if (nextStatus === "Unpaid") {
      setAmountPaidInput("0");
    } else if (amountPaidInput === "0" || Number(amountPaidInput) >= totals.totalAmount) {
      setAmountPaidInput("");
    }
    setErrors((prev) => ({ ...prev, amountPaid: undefined }));
  };

  const handleSubmitOrder = (orderStatus: TestOrderStatus) => {
    const validationErrors = validateCreateOrderForm({
      patientId: selectedPatientId,
      orderedTests: selectedTests,
      discountType,
      discountValueInput,
      additionalChargesInput,
      paymentStatus,
      amountPaidInput: effectiveAmountPaidInput,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast({
        tone: "danger",
        title: "Check order details",
        description:
          validationErrors.patientId ??
          validationErrors.orderedTests ??
          validationErrors.amountPaid ??
          validationErrors.discountValue ??
          "Please fix the highlighted fields.",
      });
      return;
    }

    const created = buildLabTestOrder({
      existingOrders: orders,
      patientId: selectedPatientId,
      orderedTests: selectedTests,
      discountType,
      discountValue: Math.max(0, Number(discountValueInput) || 0),
      additionalCharges: Math.max(0, Number(additionalChargesInput) || 0),
      paymentStatus,
      amountPaid: Math.max(0, Number(effectiveAmountPaidInput) || 0),
      paymentMethod,
      orderStatus,
      notes,
    });

    addOrder(created);
    toast({
      tone: "success",
      title:
        orderStatus === "Confirmed"
          ? `Order ${created.orderId} confirmed`
          : `Draft ${created.orderId} saved`,
      description: `${selectedPatient?.fullName ?? created.patientId} · ${created.orderedTests.length} tests (${formatCurrencyINR(created.totalAmount)}).`,
    });
    router.push("/laboratory/test-orders");
  };

  return (
    <PageContainer>
      <PageHeader
        title="Create New Test Order"
        description="Select a patient, add tests from the laboratory catalogue, apply discounts, and record payment."
        breadcrumbs={[
          { label: "Dashboard", href: "/" },
          { label: "Laboratory" },
          { label: "Test Orders", href: "/laboratory/test-orders" },
          { label: "Create Order" },
        ]}
        actions={
          <Button variant="outline" size="sm" asChild>
            <Link href="/laboratory/test-orders">
              <ArrowLeft aria-hidden="true" />
              Back to Orders
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Patient Selection + Test Selection */}
        <div className="space-y-5 lg:col-span-7 xl:col-span-8">
          {/* SECTION A: Patient Selection */}
          <Card>
            <CardHeader className="flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>1. Patient Selection</CardTitle>
                <CardDescription>
                  Search an existing patient or register a new patient without duplicates
                </CardDescription>
              </div>
              <CardAction>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setRegisterModalOpen(true)}
                >
                  <UserPlus aria-hidden="true" />
                  Register New Patient
                </Button>
              </CardAction>
            </CardHeader>

            <CardContent className="space-y-3.5">
              {errors.patientId && (
                <p role="alert" className="text-xs font-medium text-danger-text">
                  {errors.patientId}
                </p>
              )}

              {selectedPatient ? (
                <div className="flex flex-col gap-3 rounded-md border border-primary-muted bg-primary-subtle/50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar size="md">
                      <AvatarFallback>
                        {getPatientInitials(selectedPatient.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground">
                          {selectedPatient.fullName}
                        </p>
                        <Badge variant="primary" size="sm" className="font-mono">
                          {selectedPatient.patientId}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-foreground-secondary tabular-nums">
                        {selectedPatient.age} yrs · {selectedPatient.gender} ·{" "}
                        <span className="font-mono">{selectedPatient.phone}</span>
                        {selectedPatient.city && selectedPatient.city !== "—"
                          ? ` · ${selectedPatient.city}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedPatientId("")}
                  >
                    Change Patient
                  </Button>
                </div>
              ) : (
                <>
                  <Input
                    size="sm"
                    value={patientQuery}
                    onChange={(e) => setPatientQuery(e.target.value)}
                    placeholder="Search by Patient ID, name, or phone number..."
                    leftAdornment={<Search aria-hidden="true" />}
                    aria-label="Search existing patients"
                  />

                  {matchingPatients.length === 0 ? (
                    <EmptyState
                      compact
                      icon={<Users aria-hidden="true" />}
                      title="No matching patients found"
                      description="Register a new patient directly or broaden your search query."
                      action={
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() => setRegisterModalOpen(true)}
                        >
                          <UserPlus aria-hidden="true" />
                          Register New Patient
                        </Button>
                      }
                    />
                  ) : (
                    <div className="divide-y divide-border-subtle rounded-md border border-border bg-surface">
                      {matchingPatients.map((patient) => (
                        <div
                          key={patient.id}
                          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 hover:bg-surface-hover"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Avatar size="sm">
                              <AvatarFallback>
                                {getPatientInitials(patient.fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-medium text-foreground">
                                  {patient.fullName}
                                </span>
                                <span className="font-mono text-2xs text-muted-foreground">
                                  {patient.patientId}
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground tabular-nums">
                                {patient.age} yrs · {patient.gender} ·{" "}
                                <span className="font-mono">{patient.phone}</span>
                              </p>
                            </div>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPatientId(patient.patientId);
                              setErrors((prev) => ({ ...prev, patientId: undefined }));
                            }}
                          >
                            <UserCheck aria-hidden="true" />
                            Select
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* SECTION B: Test Selection */}
          <Card>
            <CardHeader className="flex-col items-stretch gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>2. Select Tests from Catalogue</CardTitle>
                  <CardDescription>
                    Active laboratory tests ({activeCatalogueTests.length} available)
                  </CardDescription>
                </div>
                <Badge variant="outline" size="sm" className="tabular-nums">
                  {selectedTests.length} selected
                </Badge>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <Input
                    size="sm"
                    value={testQuery}
                    onChange={(e) => setTestQuery(e.target.value)}
                    placeholder="Search test name or code..."
                    leftAdornment={<Search aria-hidden="true" />}
                    aria-label="Search test catalogue"
                  />
                </div>
                <Select
                  value={departmentFilter}
                  onValueChange={setDepartmentFilter}
                >
                  <SelectTrigger
                    size="sm"
                    className="w-full sm:w-48"
                    aria-label="Filter catalogue by department"
                  >
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {departments.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent>
              {filteredCatalogueTests.length === 0 ? (
                <EmptyState
                  compact
                  icon={<FlaskConical aria-hidden="true" />}
                  title="No matching tests found"
                  description="Clear your test search or switch departments."
                  action={
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setTestQuery("");
                        setDepartmentFilter("all");
                      }}
                    >
                      Clear Test Filters
                    </Button>
                  }
                />
              ) : (
                <div className="divide-y divide-border-subtle rounded-md border border-border bg-surface">
                  {filteredCatalogueTests.map((test) => {
                    const isAdded = selectedTestIds.has(test.id);
                    return (
                      <div
                        key={test.id}
                        className="flex flex-col gap-2.5 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-medium text-primary">
                              {test.testCode}
                            </span>
                            <span className="text-sm font-medium text-foreground">
                              {test.testName}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                            <span>{test.departmentName}</span>
                            <span>· {test.specimenType}</span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              · <Clock className="size-3" aria-hidden="true" />
                              {test.tatDisplay}
                            </span>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                          <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
                            {formatCurrencyINR(test.price)}
                          </span>

                          {isAdded ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled
                            >
                              <Check aria-hidden="true" />
                              Added
                            </Button>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => handleAddTest(test)}
                            >
                              <Plus aria-hidden="true" />
                              Add
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Selected Tests + Order Summary + Payment + Confirmation */}
        <div className="space-y-5 lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
          {/* Selected Tests Card */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Selected Tests ({selectedTests.length})</CardTitle>
                <CardDescription>
                  Order-time snapshot of test names and prices
                </CardDescription>
              </div>
              {selectedTests.length > 0 && (
                <CardAction>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedTests([])}
                  >
                    Clear
                  </Button>
                </CardAction>
              )}
            </CardHeader>

            <CardContent className="space-y-3">
              {errors.orderedTests && (
                <p role="alert" className="text-xs font-medium text-danger-text">
                  {errors.orderedTests}
                </p>
              )}

              {selectedTests.length === 0 ? (
                <EmptyState
                  compact
                  icon={<FlaskConical aria-hidden="true" />}
                  title="No tests added yet"
                  description="Add one or more tests from the catalogue on the left."
                />
              ) : (
                <div className="divide-y divide-border-subtle">
                  {selectedTests.map((item) => (
                    <div
                      key={item.testId}
                      className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {item.testName}
                        </p>
                        <p className="font-mono text-2xs text-muted-foreground">
                          {item.testCode} · {item.specimenType}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                          {formatCurrencyINR(item.unitPrice)}
                        </span>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          onClick={() => handleRemoveTest(item.testId)}
                          aria-label={`Remove ${item.testName}`}
                          className="text-muted-foreground hover:text-danger-text"
                        >
                          <Trash2 aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Section C & D: Order Summary & Payment Information */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>3. Summary &amp; Payment</CardTitle>
                <CardDescription>
                  Discounts, additional charges, and initial payment collection
                </CardDescription>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Discount & Additional Charges */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField
                  label="Discount"
                  htmlFor="order-discount"
                  error={errors.discountValue}
                >
                  <div className="flex items-center gap-1.5">
                    <Select
                      value={discountType}
                      onValueChange={(v) => {
                        setDiscountType(v as OrderDiscountType);
                        setErrors((prev) => ({ ...prev, discountValue: undefined }));
                      }}
                    >
                      <SelectTrigger size="sm" className="w-20" aria-label="Discount type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">₹</SelectItem>
                        <SelectItem value="percent">%</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      id="order-discount"
                      size="sm"
                      type="number"
                      min="0"
                      step="1"
                      value={discountValueInput}
                      onChange={(e) => {
                        setDiscountValueInput(e.target.value);
                        setErrors((prev) => ({ ...prev, discountValue: undefined }));
                      }}
                      error={Boolean(errors.discountValue)}
                      className="flex-1 font-mono tabular-nums"
                    />
                  </div>
                </FormField>

                <FormField
                  label="Additional Charges (₹)"
                  htmlFor="order-charges"
                  error={errors.additionalCharges}
                >
                  <Input
                    id="order-charges"
                    size="sm"
                    type="number"
                    min="0"
                    step="1"
                    value={additionalChargesInput}
                    onChange={(e) => {
                      setAdditionalChargesInput(e.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        additionalCharges: undefined,
                      }));
                    }}
                    error={Boolean(errors.additionalCharges)}
                    className="font-mono tabular-nums"
                  />
                </FormField>
              </div>

              {/* Calculated Totals */}
              <dl className="space-y-1.5 rounded-md border border-border-subtle bg-surface-subtle/50 p-3 text-xs tabular-nums">
                <div className="flex justify-between text-muted-foreground">
                  <dt>Subtotal</dt>
                  <dd className="font-mono text-foreground">
                    {formatCurrencyINR(totals.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <dt>
                    Discount{" "}
                    {discountType === "percent" && discountVal > 0
                      ? `(${Math.min(discountVal, 100)}%)`
                      : ""}
                  </dt>
                  <dd className="font-mono text-foreground">
                    −{formatCurrencyINR(totals.discountAmount)}
                  </dd>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <dt>Additional Charges</dt>
                  <dd className="font-mono text-foreground">
                    +{formatCurrencyINR(totals.additionalCharges)}
                  </dd>
                </div>
                <Separator className="my-1.5" />
                <div className="flex justify-between text-sm font-semibold text-foreground">
                  <dt>Final Total</dt>
                  <dd className="font-mono text-base text-primary">
                    {formatCurrencyINR(totals.totalAmount)}
                  </dd>
                </div>
              </dl>

              {/* Payment Information */}
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField label="Payment Status" htmlFor="order-payment-status">
                    <Select
                      value={paymentStatus}
                      onValueChange={(v) =>
                        handlePaymentStatusChange(v as OrderPaymentStatus)
                      }
                    >
                      <SelectTrigger
                        id="order-payment-status"
                        size="sm"
                        aria-label="Payment status"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Unpaid">Unpaid</SelectItem>
                        <SelectItem value="Partially Paid">Partially Paid</SelectItem>
                        <SelectItem value="Paid">Paid</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Payment Method" htmlFor="order-payment-method">
                    <Select
                      value={paymentMethod}
                      onValueChange={(v) =>
                        setPaymentMethod(v as OrderPaymentMethod)
                      }
                      disabled={paymentStatus === "Unpaid"}
                    >
                      <SelectTrigger
                        id="order-payment-method"
                        size="sm"
                        aria-label="Payment method"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="Card">Card</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField
                    label="Amount Paid (₹)"
                    htmlFor="order-amount-paid"
                    error={errors.amountPaid}
                  >
                    <Input
                      id="order-amount-paid"
                      size="sm"
                      type="number"
                      min="0"
                      step="1"
                      disabled={paymentStatus !== "Partially Paid"}
                      value={effectiveAmountPaidInput}
                      onChange={(e) => {
                        setAmountPaidInput(e.target.value);
                        setErrors((prev) => ({ ...prev, amountPaid: undefined }));
                      }}
                      error={Boolean(errors.amountPaid)}
                      className="font-mono tabular-nums"
                    />
                  </FormField>

                  <FormField label="Remaining Balance">
                    <div className="flex h-8 items-center rounded-sm border border-border bg-surface-subtle px-2.5 font-mono text-xs font-semibold tabular-nums">
                      <span
                        className={
                          remainingBalance > 0
                            ? "text-danger-text"
                            : "text-success-text"
                        }
                      >
                        {formatCurrencyINR(remainingBalance)}
                      </span>
                    </div>
                  </FormField>
                </div>

                <FormField label="Order Notes (optional)" htmlFor="order-notes">
                  <Textarea
                    id="order-notes"
                    placeholder="Referring clinician, fasting check, or collection notes..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="min-h-[64px]"
                  />
                </FormField>
              </div>

              {/* Section E: Order Confirmation Buttons */}
              <div className="flex flex-col gap-2 border-t border-border-subtle pt-3 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => handleSubmitOrder("Draft")}
                >
                  <Save aria-hidden="true" />
                  Save Draft
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  className="flex-1"
                  onClick={() => handleSubmitOrder("Confirmed")}
                >
                  <Check aria-hidden="true" />
                  Confirm Order
                </Button>
              </div>

              <div className="flex justify-center">
                <Button type="button" size="sm" variant="ghost" asChild>
                  <Link href="/laboratory/test-orders">
                    <X aria-hidden="true" />
                    Cancel Order Creation
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Patient Registration Shortcut Modal */}
      <PatientRegistrationDialog
        open={registerModalOpen}
        onOpenChange={setRegisterModalOpen}
        onRegistered={(patient) => {
          setSelectedPatientId(patient.patientId);
          setErrors((prev) => ({ ...prev, patientId: undefined }));
        }}
      />
    </PageContainer>
  );
}
