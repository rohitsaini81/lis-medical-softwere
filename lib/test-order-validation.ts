import { MOCK_TODAY_ISO } from "@/data/mock-patients";
import type {
  LabTestOrder,
  OrderDiscountType,
  OrderPaymentMethod,
  OrderPaymentStatus,
  OrderedTestSnapshot,
  TestOrderStatus,
} from "@/types/test-order";
import type { LabTestDefinition } from "@/types/test-catalogue";

export interface OrderCalculationResult {
  subtotal: number;
  discountAmount: number;
  additionalCharges: number;
  totalAmount: number;
}

export interface CreateOrderValidationErrors {
  patientId?: string;
  orderedTests?: string;
  discountValue?: string;
  additionalCharges?: string;
  amountPaid?: string;
}

export function toOrderedTestSnapshot(
  test: LabTestDefinition
): OrderedTestSnapshot {
  return {
    testId: test.id,
    testCode: test.testCode,
    testName: test.testName,
    departmentName: test.departmentName,
    specimenType: test.specimenType,
    tatDisplay: test.tatDisplay,
    unitPrice: test.price,
  };
}

export function generateUniqueOrderId(existingOrders: LabTestOrder[]): string {
  const existingIds = new Set(
    existingOrders.map((o) => o.orderId.trim().toUpperCase())
  );
  const maxNum = existingOrders.reduce((max, o) => {
    const match = /^ORD-2026-(\d+)$/i.exec(o.orderId.trim());
    if (!match) return max;
    const num = Number.parseInt(match[1], 10);
    return Number.isFinite(num) && num > max ? num : max;
  }, 4116);

  let next = maxNum + 1;
  while (existingIds.has(`ORD-2026-${next}`)) {
    next += 1;
  }
  return `ORD-2026-${next}`;
}

export function calculateOrderTotals(
  orderedTests: OrderedTestSnapshot[],
  discountType: OrderDiscountType,
  discountValueRaw: number,
  additionalChargesRaw: number
): OrderCalculationResult {
  const subtotal = orderedTests.reduce((sum, item) => sum + item.unitPrice, 0);
  const safeDiscountVal =
    Number.isFinite(discountValueRaw) && discountValueRaw > 0
      ? discountValueRaw
      : 0;
  const safeCharges =
    Number.isFinite(additionalChargesRaw) && additionalChargesRaw > 0
      ? additionalChargesRaw
      : 0;

  const rawDiscount =
    discountType === "percent"
      ? Math.round((subtotal * Math.min(safeDiscountVal, 100)) / 100)
      : safeDiscountVal;
  const discountAmount = Math.min(subtotal, Math.max(0, rawDiscount));
  const totalAmount = Math.max(0, subtotal - discountAmount + safeCharges);

  return {
    subtotal,
    discountAmount,
    additionalCharges: safeCharges,
    totalAmount,
  };
}

export function validateCreateOrderForm(params: {
  patientId: string;
  orderedTests: OrderedTestSnapshot[];
  discountType: OrderDiscountType;
  discountValueInput: string;
  additionalChargesInput: string;
  paymentStatus: OrderPaymentStatus;
  amountPaidInput: string;
}): CreateOrderValidationErrors {
  const errors: CreateOrderValidationErrors = {};

  if (!params.patientId.trim()) {
    errors.patientId = "Select an existing patient or register a new one.";
  }

  if (params.orderedTests.length === 0) {
    errors.orderedTests = "Select at least one test from the catalogue.";
  }

  const subtotal = params.orderedTests.reduce((s, t) => s + t.unitPrice, 0);

  const discountVal = params.discountValueInput.trim()
    ? Number(params.discountValueInput)
    : 0;
  if (Number.isNaN(discountVal) || discountVal < 0) {
    errors.discountValue = "Discount cannot be negative.";
  } else if (params.discountType === "percent" && discountVal > 100) {
    errors.discountValue = "Percentage discount cannot exceed 100%.";
  } else if (params.discountType === "fixed" && discountVal > subtotal) {
    errors.discountValue = "Fixed discount cannot exceed subtotal.";
  }

  const chargesVal = params.additionalChargesInput.trim()
    ? Number(params.additionalChargesInput)
    : 0;
  if (Number.isNaN(chargesVal) || chargesVal < 0) {
    errors.additionalCharges = "Additional charges cannot be negative.";
  }

  const { totalAmount } = calculateOrderTotals(
    params.orderedTests,
    params.discountType,
    Number.isNaN(discountVal) ? 0 : discountVal,
    Number.isNaN(chargesVal) ? 0 : chargesVal
  );

  const paidVal = params.amountPaidInput.trim()
    ? Number(params.amountPaidInput)
    : 0;
  if (Number.isNaN(paidVal) || paidVal < 0) {
    errors.amountPaid = "Amount paid cannot be negative.";
  } else if (paidVal > totalAmount) {
    errors.amountPaid = "Amount paid cannot exceed final total.";
  } else if (
    params.paymentStatus === "Partially Paid" &&
    totalAmount > 0 &&
    (paidVal <= 0 || paidVal >= totalAmount)
  ) {
    errors.amountPaid =
      "Partial payment must be greater than ₹0 and less than final total.";
  }

  return errors;
}

export function buildLabTestOrder(params: {
  existingOrders: LabTestOrder[];
  patientId: string;
  orderedTests: OrderedTestSnapshot[];
  discountType: OrderDiscountType;
  discountValue: number;
  additionalCharges: number;
  paymentStatus: OrderPaymentStatus;
  amountPaid: number;
  paymentMethod: OrderPaymentMethod;
  orderStatus: TestOrderStatus;
  notes?: string;
}): LabTestOrder {
  const { subtotal, discountAmount, additionalCharges, totalAmount } =
    calculateOrderTotals(
      params.orderedTests,
      params.discountType,
      params.discountValue,
      params.additionalCharges
    );

  const resolvedPaid =
    params.paymentStatus === "Unpaid"
      ? 0
      : params.paymentStatus === "Paid"
        ? totalAmount
        : Math.min(totalAmount, Math.max(0, params.amountPaid));

  const remainingBalance = Math.max(0, totalAmount - resolvedPaid);
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");

  return {
    id: `tord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderId: generateUniqueOrderId(params.existingOrders),
    patientId: params.patientId,
    orderedTests: params.orderedTests,
    orderDate: MOCK_TODAY_ISO,
    createdAt: `18 Dec 2026 · ${hh}:${mm}`,
    subtotal,
    discountType: params.discountType,
    discountValue: params.discountValue,
    discountAmount,
    additionalCharges,
    totalAmount,
    paymentStatus: params.paymentStatus,
    amountPaid: resolvedPaid,
    remainingBalance,
    paymentMethod: params.paymentMethod,
    orderStatus: params.orderStatus,
    notes: params.notes?.trim() || undefined,
  };
}
