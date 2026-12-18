"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui";
import {
  DAILY_ACTIVITY_DATASETS,
  type ActivityRangeKey,
} from "@/data/mock-dashboard";

type SeriesKey = "orders" | "samples" | "registrations" | "reports";

const SERIES_CONFIG: {
  key: SeriesKey;
  label: string;
  color: string;
  dotClass: string;
}[] = [
  {
    key: "orders",
    label: "Test orders",
    color: "#0284c7",
    dotClass: "bg-info",
  },
  {
    key: "samples",
    label: "Samples collected",
    color: "#0f766e",
    dotClass: "bg-primary",
  },
  {
    key: "registrations",
    label: "Patient registrations",
    color: "#d97706",
    dotClass: "bg-warning",
  },
  {
    key: "reports",
    label: "Reports generated",
    color: "#16a34a",
    dotClass: "bg-success",
  },
];

export interface DailyActivityChartProps {
  loading?: boolean;
}

export function DailyActivityChart({ loading = false }: DailyActivityChartProps) {
  const [range, setRange] = React.useState<ActivityRangeKey>("today");
  const [visibleSeries, setVisibleSeries] = React.useState<Record<SeriesKey, boolean>>({
    orders: true,
    samples: true,
    registrations: true,
    reports: true,
  });
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const dataset = DAILY_ACTIVITY_DATASETS[range];
  const points = dataset.points;
  const activeIdx =
    hoveredIdx !== null && hoveredIdx < points.length
      ? hoveredIdx
      : points.length - 1;
  const activePoint = points[activeIdx];

  const toggleSeries = (key: SeriesKey) => {
    setVisibleSeries((prev) => {
      const enabledCount = Object.values(prev).filter(Boolean).length;
      if (prev[key] && enabledCount === 1) return prev; // Keep at least 1 visible
      return { ...prev, [key]: !prev[key] };
    });
  };

  // Compute SVG chart geometry
  const width = 640;
  const height = 220;
  const padLeft = 40;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const innerWidth = width - padLeft - padRight;
  const innerHeight = height - padTop - padBottom;

  const activeKeys = SERIES_CONFIG.filter((s) => visibleSeries[s.key]).map((s) => s.key);
  const rawMax = Math.max(
    10,
    ...points.flatMap((pt) => activeKeys.map((k) => pt[k]))
  );
  const niceMax = Math.ceil((rawMax * 1.12) / 10) * 10;

  const getX = (idx: number) =>
    points.length <= 1
      ? padLeft + innerWidth / 2
      : padLeft + (idx / (points.length - 1)) * innerWidth;
  const getY = (val: number) =>
    padTop + innerHeight - (val / niceMax) * innerHeight;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(niceMax * ratio),
    y: padTop + innerHeight - ratio * innerHeight,
  }));

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-56" />
          </div>
          <Skeleton className="h-8 w-44" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
          <Skeleton className="h-56 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Daily Laboratory Activity</CardTitle>
          <CardDescription>
            Registrations, test orders, sample collections, and generated reports ({dataset.label})
          </CardDescription>
        </div>

        <CardAction>
          <Tabs
            value={range}
            onValueChange={(v) => {
              setRange(v as ActivityRangeKey);
              setHoveredIdx(null);
            }}
          >
            <TabsList variant="pill">
              <TabsTrigger value="today" variant="pill">
                Today
              </TabsTrigger>
              <TabsTrigger value="7d" variant="pill">
                7 Days
              </TabsTrigger>
              <TabsTrigger value="30d" variant="pill">
                30 Days
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        {/* 4 Summary Activity Metrics */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              key: "registrations" as const,
              label: range === "today" ? "Registrations Today" : "Registrations",
              value: dataset.summary.registrations,
              dot: "bg-warning",
            },
            {
              key: "orders" as const,
              label: "Test Orders Received",
              value: dataset.summary.orders,
              dot: "bg-info",
            },
            {
              key: "samples" as const,
              label: "Samples Collected",
              value: dataset.summary.samples,
              dot: "bg-primary",
            },
            {
              key: "reports" as const,
              label: "Reports Generated",
              value: dataset.summary.reports,
              dot: "bg-success",
            },
          ].map((stat) => (
            <div
              key={stat.key}
              className="rounded-sm border border-border-subtle bg-surface-subtle/50 px-3 py-2"
            >
              <div className="flex items-center gap-1.5 text-2xs font-medium text-muted-foreground">
                <span className={cn("size-2 rounded-full shrink-0", stat.dot)} aria-hidden="true" />
                <span className="truncate">{stat.label}</span>
              </div>
              <p className="mt-1 text-lg font-semibold text-foreground tabular-nums">
                {stat.value.toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>

        {/* Interactive Legend + Active Point Readout */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border-subtle py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SERIES_CONFIG.map((series) => {
              const enabled = visibleSeries[series.key];
              return (
                <button
                  key={series.key}
                  type="button"
                  onClick={() => toggleSeries(series.key)}
                  aria-pressed={enabled}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-sm border px-2 py-1 text-xs transition-colors cursor-pointer",
                    enabled
                      ? "border-border bg-surface text-foreground-secondary hover:bg-surface-subtle"
                      : "border-transparent bg-surface-subtle/50 text-subtle-foreground opacity-60"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn("size-2 rounded-full", series.dotClass)}
                  />
                  <span>{series.label}</span>
                </button>
              );
            })}
          </div>

          {activePoint && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs tabular-nums">
              <span className="font-semibold text-foreground">{activePoint.label}:</span>
              {visibleSeries.orders && (
                <span className="text-info-text">Orders {activePoint.orders}</span>
              )}
              {visibleSeries.samples && (
                <span className="text-primary">Samples {activePoint.samples}</span>
              )}
              {visibleSeries.registrations && (
                <span className="text-warning-text">Reg {activePoint.registrations}</span>
              )}
              {visibleSeries.reports && (
                <span className="text-success-text">Reports {activePoint.reports}</span>
              )}
            </div>
          )}
        </div>

        {/* Responsive SVG Multi-Line Chart */}
        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={`Daily laboratory activity chart for ${dataset.label}`}
            className="h-52 w-full select-none sm:h-56"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {/* Horizontal grid lines & Y-axis labels */}
            {yTicks.map((tick) => (
              <g key={tick.value}>
                <line
                  x1={padLeft}
                  y1={tick.y}
                  x2={width - padRight}
                  y2={tick.y}
                  stroke="#e2e8f0"
                  strokeDasharray={tick.value === 0 ? undefined : "3 3"}
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 8}
                  y={tick.y + 3.5}
                  textAnchor="end"
                  className="fill-slate-400 text-[10px] font-mono"
                >
                  {tick.value}
                </text>
              </g>
            ))}

            {/* Vertical hover guide */}
            {activePoint && (
              <line
                x1={getX(activeIdx)}
                y1={padTop}
                x2={getX(activeIdx)}
                y2={padTop + innerHeight}
                stroke="#cbd5e1"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
            )}

            {/* Series polylines & data points */}
            {SERIES_CONFIG.filter((s) => visibleSeries[s.key]).map((series) => {
              const pathD = points
                .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${getX(idx)} ${getY(pt[series.key])}`)
                .join(" ");

              return (
                <g key={series.key}>
                  <path
                    d={pathD}
                    fill="none"
                    stroke={series.color}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {points.map((pt, idx) => {
                    const isFocused = idx === activeIdx;
                    return (
                      <circle
                        key={`${series.key}-${pt.label}`}
                        cx={getX(idx)}
                        cy={getY(pt[series.key])}
                        r={isFocused ? 4 : 2.5}
                        fill="#ffffff"
                        stroke={series.color}
                        strokeWidth={isFocused ? 2.5 : 1.75}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* X-axis labels */}
            {points.map((pt, idx) => (
              <text
                key={pt.label}
                x={getX(idx)}
                y={height - 6}
                textAnchor="middle"
                className={cn(
                  "text-[10px] font-mono",
                  idx === activeIdx ? "fill-slate-900 font-semibold" : "fill-slate-500"
                )}
              >
                {pt.label}
              </text>
            ))}

            {/* Invisible interactive hit zones per X-axis point */}
            {points.map((pt, idx) => {
              const slotWidth = innerWidth / Math.max(1, points.length);
              const xCenter = getX(idx);
              return (
                <rect
                  key={`hit-${pt.label}`}
                  x={Math.max(padLeft, xCenter - slotWidth / 2)}
                  y={padTop}
                  width={slotWidth}
                  height={innerHeight + padBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                />
              );
            })}
          </svg>
        </div>
      </CardContent>
    </Card>
  );
}
