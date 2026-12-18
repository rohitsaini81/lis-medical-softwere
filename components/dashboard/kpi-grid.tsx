import * as React from "react";
import {
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  IndianRupee,
  TestTube2,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent, CardSkeleton } from "@/components/ui";
import type { DashboardKpi, KpiIconKey } from "@/data/mock-dashboard";
import type { StatusTone } from "@/lib/design-tokens";

const iconMap: Record<KpiIconKey, React.ComponentType<{ className?: string }>> = {
  patients: Users,
  orders: ClipboardList,
  samples: TestTube2,
  verification: ClipboardCheck,
  reports: FileCheck2,
  revenue: IndianRupee,
};

const iconToneClasses: Record<StatusTone, string> = {
  info: "bg-info-bg text-info-text border-info-border",
  warning: "bg-warning-bg text-warning-text border-warning-border",
  success: "bg-success-bg text-success-text border-success-border",
  danger: "bg-danger-bg text-danger-text border-danger-border",
  stat: "bg-stat-bg text-stat-text border-stat-border",
  neutral: "bg-neutral-bg text-neutral-text border-neutral-border",
};

const indicatorBarClasses: Record<StatusTone, string> = {
  info: "bg-info",
  warning: "bg-warning",
  success: "bg-success",
  danger: "bg-danger",
  stat: "bg-stat",
  neutral: "bg-neutral",
};

export interface KpiGridProps {
  items: DashboardKpi[];
  loading?: boolean;
}

export function KpiGrid({ items, loading = false }: KpiGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <CardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  return (
    <div
      data-slot="kpi-grid"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6"
    >
      {items.map((kpi) => {
        const Icon = iconMap[kpi.icon];
        const isPositiveTrend = kpi.trend === "up";
        return (
          <Card key={kpi.id} className="relative overflow-hidden">
            {/* Subtle top clinical indicator bar */}
            <span
              aria-hidden="true"
              className={cn(
                "absolute inset-x-0 top-0 h-0.5",
                indicatorBarClasses[kpi.tone]
              )}
            />
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-muted-foreground leading-snug">
                  {kpi.title}
                </p>
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-sm border",
                    iconToneClasses[kpi.tone]
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <p className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {kpi.value}
                </p>
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 font-medium tabular-nums",
                    kpi.id === "samples-awaiting"
                      ? "text-success-text"
                      : isPositiveTrend
                        ? "text-success-text"
                        : "text-warning-text"
                  )}
                >
                  {isPositiveTrend ? (
                    <TrendingUp className="size-3.5" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="size-3.5" aria-hidden="true" />
                  )}
                  {kpi.comparison}
                </span>
              </div>

              <p className="mt-1 truncate text-2xs text-subtle-foreground">
                {kpi.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
