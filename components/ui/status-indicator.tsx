import * as React from "react";

import { cn } from "@/lib/utils";
import type { StatusTone } from "@/lib/design-tokens";

const toneStyles: Record<StatusTone, { dot: string; ring: string; text: string }> = {
  success: {
    dot: "bg-success",
    ring: "bg-success/30",
    text: "text-success-text",
  },
  warning: {
    dot: "bg-warning",
    ring: "bg-warning/30",
    text: "text-warning-text",
  },
  danger: {
    dot: "bg-danger",
    ring: "bg-danger/30",
    text: "text-danger-text",
  },
  info: {
    dot: "bg-info",
    ring: "bg-info/30",
    text: "text-info-text",
  },
  stat: {
    dot: "bg-stat",
    ring: "bg-stat/30",
    text: "text-stat-text",
  },
  neutral: {
    dot: "bg-neutral",
    ring: "bg-neutral/30",
    text: "text-neutral-text",
  },
};

export interface StatusIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: StatusTone;
  label: string;
  /** Subtle ping animation for live operational states (e.g. online analyzer). */
  pulse?: boolean;
  /** Render label in muted body color instead of semantic tone color. */
  mutedLabel?: boolean;
}

export function StatusIndicator({
  tone = "neutral",
  label,
  pulse = false,
  mutedLabel = false,
  className,
  ...props
}: StatusIndicatorProps) {
  const styles = toneStyles[tone];

  return (
    <span
      data-slot="status-indicator"
      className={cn("inline-flex items-center gap-2 text-xs font-medium", className)}
      {...props}
    >
      <span className="relative flex size-2 shrink-0" aria-hidden="true">
        {pulse && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full",
              styles.ring
            )}
          />
        )}
        <span className={cn("relative inline-flex size-2 rounded-full", styles.dot)} />
      </span>
      <span className={mutedLabel ? "text-foreground-secondary" : styles.text}>
        {label}
      </span>
    </span>
  );
}
