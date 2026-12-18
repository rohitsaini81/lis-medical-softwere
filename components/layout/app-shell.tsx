"use client";

import * as React from "react";

import {
  MOCK_LABORATORIES,
  MOCK_NOTIFICATIONS,
  NAVIGATION_GROUPS,
  type ShellNotification,
} from "@/config/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = React.useState(false);
  const [activeLabId, setActiveLabId] = React.useState(MOCK_LABORATORIES[0].id);
  const [notifications, setNotifications] =
    React.useState<ShellNotification[]>(MOCK_NOTIFICATIONS);

  const activeLab =
    MOCK_LABORATORIES.find((lab) => lab.id === activeLabId) ?? MOCK_LABORATORIES[0];

  const handleMarkNotificationRead = React.useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    );
  }, []);

  const handleMarkAllNotificationsRead = React.useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  }, []);

  return (
    <div
      data-slot="app-shell"
      className="flex min-h-screen w-full bg-canvas text-foreground"
    >
      <Sidebar
        groups={NAVIGATION_GROUPS}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileSidebarOpen}
        onMobileOpenChange={setMobileSidebarOpen}
        activeLabName={activeLab.name}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          collapsed={sidebarCollapsed}
          onToggleDesktopSidebar={() => setSidebarCollapsed((prev) => !prev)}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          laboratories={MOCK_LABORATORIES}
          activeLab={activeLab}
          onSelectLab={setActiveLabId}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        />

        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
