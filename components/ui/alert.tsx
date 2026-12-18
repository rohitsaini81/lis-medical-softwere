import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

export const alertVariants = cva(
  "relative flex items-start gap-3 rounded-md border px-4 py-3 text-sm",
  {
    variants: {
      tone: {
        neutral: "bg-neutral-bg text-neutral-text border-neutral-border",
        info: "bg-info-bg text-info-text border-info-border",
        success: "bg-success-bg text-success-text border-success-border",
        warning: "bg-warning-bg text-warning-text border-warning-border",
        danger: "bg-danger-bg text-danger-text border-danger-border",
      },
    },
    defaultVariants: {
      tone: "info",
    },
  }
);

const defaultIcons = {
  neutral: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
} as const;

export interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {
  icon?: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
}

export function Alert({
  className,
  tone = "info",
  icon,
  action,
  onDismiss,
  children,
  ...props
}: AlertProps) {
  const safeTone = tone ?? "info";
  const Icon = defaultIcons[safeTone];

  return (
    <div
      role={safeTone === "danger" || safeTone === "warning" ? "alert" : "status"}
      data-slot="alert"
      className={cn(alertVariants({ tone }), className)}
      {...props}
    >
      <span className="mt-0.5 shrink-0 [&_svg]:size-4" aria-hidden="true">
        {icon ?? <Icon />}
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">{children}</div>
      {(action || onDismiss) && (
        <div className="flex shrink-0 items-center gap-2">
          {action}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss alert"
              className="rounded-xs p-0.5 opacity-75 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function AlertTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h5
      data-slot="alert-title"
      className={cn("text-sm font-semibold leading-snug", className)}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      data-slot="alert-description"
      className={cn("text-xs leading-relaxed opacity-90", className)}
      {...props}
    />
  );
}
