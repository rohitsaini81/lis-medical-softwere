export type TestOrderStatus = "Draft" | "Confirmed" | "Cancelled";

export type OrderPaymentStatus = "Unpaid" | "Partially Paid" | "Paid";

export type OrderPaymentMethod = "Cash" | "UPI" | "Card" | "Other";

export type OrderDiscountType = "fixed" | "percent";

export interface OrderedTestSnapshot {
  testId: string;
  testCode: string;
  testName: string;
  departmentName: string;
  specimenType: string;
  tatDisplay: string;
  unitPrice: number;
}

export interface LabTestOrder {
  id: string;
  orderId: string;
  patientId: string;
  orderedTests: OrderedTestSnapshot[];
  orderDate: string; // ISO YYYY-MM-DD
  createdAt: string; // Display timestamp
  subtotal: number;
  discountType: OrderDiscountType;
  discountValue: number;
  discountAmount: number;
  additionalCharges: number;
  totalAmount: number;
  paymentStatus: OrderPaymentStatus;
  amountPaid: number;
  remainingBalance: number;
  paymentMethod: OrderPaymentMethod;
  orderStatus: TestOrderStatus;
  notes?: string;
}
