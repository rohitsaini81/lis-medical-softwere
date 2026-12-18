import type { BadgeProps } from "@/components/ui";
import type {
  OrderReportStatus,
  OrderResultStatus,
  OrderSampleStatus,
  PatientReportSummary,
} from "@/types/patient";

type BadgeVariant = NonNullable<BadgeProps["variant"]>;

export const SAMPLE_STATUS_BADGE: Record<OrderSampleStatus, BadgeVariant> = {
  Pending: "warning",
  Collected: "info",
  Processing: "info",
  Completed: "success",
  Rejected: "danger",
  "Recollection Required": "danger",
  Cancelled: "neutral",
};

export const RESULT_STATUS_BADGE: Record<OrderResultStatus, BadgeVariant> = {
  Pending: "warning",
  Entered: "info",
  Verified: "success",
  Cancelled: "neutral",
};

export const REPORT_STATUS_BADGE: Record<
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
