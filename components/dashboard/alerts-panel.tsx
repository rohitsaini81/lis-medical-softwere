"use client";

import * as React from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  PackageX,
  RefreshCw,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Separator,
  Skeleton,
  StatusIndicator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  useToast,
} from "@/components/ui";
import {
  INITIAL_ANALYZERS,
  INITIAL_OPERATIONAL_ALERTS,
  type AnalyzerStatusItem,
  type OperationalAlert,
  type OperationalAlertCategory,
} from "@/data/mock-dashboard";

const categoryIconMap: Record<
  OperationalAlertCategory,
  React.ComponentType<{ className?: string }>
> = {
  delayed: Clock,
  inventory: PackageX,
  expiry: CalendarClock,
};

const analyzerToneMap: Record<AnalyzerStatusItem["status"], "success" | "warning" | "danger"> = {
  Online: "success",
  Warning: "warning",
  Offline: "danger",
};

export interface AlertsPanelProps {
  loading?: boolean;
}

export function AlertsPanel({ loading = false }: AlertsPanelProps) {
  const { toast } = useToast();
  const [alerts, setAlerts] = React.useState<OperationalAlert[]>(
    INITIAL_OPERATIONAL_ALERTS
  );
  const [analyzers, setAnalyzers] =
    React.useState<AnalyzerStatusItem[]>(INITIAL_ANALYZERS);
  const [checkingAnalyzers, setCheckingAnalyzers] = React.useState(false);

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
    toast({
      tone: "info",
      title: "Alert acknowledged",
      description: "Removed from active dashboard queue.",
    });
  };

  const handlePingAnalyzers = () => {
    setCheckingAnalyzers(true);
    setTimeout(() => {
      setAnalyzers((prev) =>
        prev.map((a) =>
          a.status === "Online" ? { ...a, lastHeartbeat: "Just now" } : a
        )
      );
      setCheckingAnalyzers(false);
      toast({
        tone: "success",
        title: "Analyzer status refreshed",
        description: "Mock connection check completed (2 online, 1 warning, 1 offline).",
      });
    }, 550);
  };

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-48" />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const onlineCount = analyzers.filter((a) => a.status === "Online").length;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <div>
          <CardTitle>Alerts &amp; Analyzers</CardTitle>
          <CardDescription>
            Stock, expiry, TAT delays, and analyzer link status (mock)
          </CardDescription>
        </div>
        <CardAction>
          <Badge variant={alerts.length > 0 ? "warning" : "success"} size="sm">
            {alerts.length} active
          </Badge>
        </CardAction>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        <Tabs defaultValue="alerts" className="flex-1">
          <TabsList variant="underline">
            <TabsTrigger value="alerts" variant="underline">
              Operational Alerts ({alerts.length})
            </TabsTrigger>
            <TabsTrigger value="analyzers" variant="underline">
              Analyzers ({onlineCount}/{analyzers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="alerts" className="mt-3 space-y-2.5">
            {alerts.length === 0 ? (
              <EmptyState
                compact
                icon={<CheckCircle2 className="text-success-text" aria-hidden="true" />}
                title="All operational alerts cleared"
                description="No pending reagent, expiry, or TAT delay warnings."
                action={
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setAlerts(INITIAL_OPERATIONAL_ALERTS)}
                  >
                    Restore Mock Alerts
                  </Button>
                }
              />
            ) : (
              alerts.map((alert) => {
                const Icon = categoryIconMap[alert.category];
                return (
                  <Alert
                    key={alert.id}
                    tone={alert.tone}
                    icon={<Icon aria-hidden="true" />}
                    onDismiss={() => dismissAlert(alert.id)}
                    className="px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <AlertTitle className="text-xs font-semibold">
                        {alert.title}
                      </AlertTitle>
                      <span className="shrink-0 text-2xs opacity-75">
                        {alert.timestamp}
                      </span>
                    </div>
                    <AlertDescription className="text-xs">
                      {alert.detail}
                    </AlertDescription>
                  </Alert>
                );
              })
            )}
          </TabsContent>

          <TabsContent value="analyzers" className="mt-3 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Simulated instrument interface status
              </p>
              <Button
                size="sm"
                variant="outline"
                loading={checkingAnalyzers}
                onClick={handlePingAnalyzers}
              >
                {!checkingAnalyzers && <RefreshCw aria-hidden="true" />}
                Check Links
              </Button>
            </div>

            <div className="divide-y divide-border-subtle rounded-md border border-border bg-surface">
              {analyzers.map((analyzer) => (
                <div
                  key={analyzer.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {analyzer.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {analyzer.department} · Heartbeat {analyzer.lastHeartbeat}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusIndicator
                      tone={analyzerToneMap[analyzer.status]}
                      pulse={analyzer.status === "Online"}
                      label={analyzer.status}
                    />
                    <span className="font-mono text-2xs text-subtle-foreground tabular-nums">
                      {analyzer.queuedRuns} queued
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="flex items-center gap-2 text-2xs text-muted-foreground">
              <AlertTriangle className="size-3.5 shrink-0 text-warning-text" aria-hidden="true" />
              <span>Mock data only — not connected to physical LIS middleware.</span>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
