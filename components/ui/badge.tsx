import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-sm border font-medium whitespace-nowrap select-none",
  {
    variants: {
      variant: {
        neutral: "bg-neutral-bg text-neutral-text border-neutral-border",
        primary: "bg-primary-subtle text-primary border-primary-muted",
        info: "bg-info-bg text-info-text border-info-border",
        success: "bg-success-bg text-success-text border-success-border",
        warning: "bg-warning-bg text-warning-text border-warning-border",
        danger: "bg-danger-bg text-danger-text border-danger-border",
        stat: "bg-stat-bg text-stat-text border-stat-border font-semibold",
        outline: "bg-surface text-foreground-secondary border-border-strong",
      },
      size: {
        sm: "h-5 px-1.5 text-2xs",
        md: "h-6 px-2 text-xs",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "md",
    },
  }
);

const dotColors: Record<NonNullable<VariantProps<typeof badgeVariants>["variant"]>, string> = {
  neutral: "bg-neutral",
  primary: "bg-primary",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  stat: "bg-stat",
  outline: "bg-muted-foreground",
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({
  className,
  variant = "neutral",
  size = "md",
  dot = false,
  children,
  ...props
}: BadgeProps) {
  const tone = variant ?? "neutral";
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("size-1.5 rounded-full shrink-0", dotColors[tone])}
        />
      )}
      {children}
    </span>
  );
}
