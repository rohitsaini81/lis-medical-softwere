"use client";

import * as React from "react";
import Link from "next/link";
import { ClipboardList, RefreshCw } from "lucide-react";

import { Badge, Button, useToast } from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout";
import { DASHBOARD_KPIS } from "@/data/mock-dashboard";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { DailyActivityChart } from "@/components/dashboard/daily-activity-chart";
import { AlertsPanel } from "@/components/dashboard/alerts-panel";
import { PendingWorkQueue } from "@/components/dashboard/pending-work-queue";
import { RecentReportsCard } from "@/components/dashboard/recent-reports-card";

export function DashboardView() {
  const { toast } = useToast();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      toast({
        tone: "success",
        title: "Dashboard refreshed",
        description: "Displayed mock metrics updated for 18 Dec 2026.",
      });
    }, 650);
  };

  return (
    <PageContainer>
      <PageHeader
        title="Laboratory Dashboard"
        description="Operational summary of today's patients, specimen flow, verification workload, and analyzer health."
        breadcrumbs={[{ label: "Overview" }, { label: "Dashboard" }]}
        badge={
          <Badge variant="primary" size="sm">
            18 Dec 2026 · Shift A
          </Badge>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              loading={isRefreshing}
              loadingText="Refreshing..."
              onClick={handleRefresh}
            >
              {!isRefreshing && <RefreshCw aria-hidden="true" />}
              Refresh Data
            </Button>
            <Button variant="primary" size="sm" asChild>
              <Link href="/laboratory/test-orders">
                <ClipboardList aria-hidden="true" />
                Test Orders
              </Link>
            </Button>
          </>
        }
      />

      {/* Part 3.1: Summary Statistics */}
      <KpiGrid items={DASHBOARD_KPIS} loading={isRefreshing} />

      {/* Part 3.2 (Daily Activity) & Part 3.5 (Alerts & Analyzer Status) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8">
          <DailyActivityChart loading={isRefreshing} />
        </div>
        <div className="lg:col-span-5 xl:col-span-4">
          <AlertsPanel loading={isRefreshing} />
        </div>
      </div>

      {/* Part 3.3: Pending Work Queue */}
      <PendingWorkQueue loading={isRefreshing} />

      {/* Part 3.4: Recent Reports */}
      <RecentReportsCard loading={isRefreshing} />
    </PageContainer>
  );
}
