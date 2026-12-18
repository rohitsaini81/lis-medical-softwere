"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, FlaskConical, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import {
  Badge,
  Button,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui";
import {
  NAVIGATION_GROUPS,
  findNavMatch,
  type NavGroup,
  type NavItem,
} from "@/config/navigation";

export interface SidebarProps {
  groups?: NavGroup[];
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  activeLabName?: string;
}

function isItemActive(pathname: string, item: NavItem): boolean {
  if (item.href === "/") return pathname === "/";
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

interface SidebarNavContentProps {
  groups: NavGroup[];
  collapsed: boolean;
  pathname: string;
  openGroups: Record<string, boolean>;
  onToggleGroup: (groupId: string) => void;
  onNavigate?: () => void;
}

function SidebarNavContent({
  groups,
  collapsed,
  pathname,
  openGroups,
  onToggleGroup,
  onNavigate,
}: SidebarNavContentProps) {
  return (
    <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-3">
      {groups.map((group, groupIdx) => {
        const isGroupOpen = openGroups[group.id] ?? group.defaultOpen ?? true;

        return (
          <div key={group.id} className="space-y-1">
            {collapsed ? (
              groupIdx > 0 && <Separator className="mx-auto my-2 w-7" />
            ) : (
              <button
                type="button"
                onClick={() => onToggleGroup(group.id)}
                aria-expanded={isGroupOpen}
                className={cn(
                  "flex w-full items-center justify-between rounded-sm px-2 py-1 text-2xs font-semibold uppercase tracking-wider",
                  "text-muted-foreground transition-colors hover:text-foreground cursor-pointer",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                )}
              >
                <span>{group.label}</span>
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-150",
                    !isGroupOpen && "-rotate-90"
                  )}
                  aria-hidden="true"
                />
              </button>
            )}

            {(collapsed || isGroupOpen) && (
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(pathname, item);

                  const linkNode = (
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group relative flex items-center rounded-sm text-sm transition-colors duration-150",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        collapsed
                          ? "mx-auto size-9 justify-center"
                          : "gap-2.5 px-2.5 py-1.5",
                        active
                          ? "bg-primary-subtle font-medium text-primary"
                          : "text-foreground-secondary hover:bg-surface-subtle hover:text-foreground"
                      )}
                    >
                      {active && !collapsed && (
                        <span
                          aria-hidden="true"
                          className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-full bg-primary"
                        />
                      )}
                      <Icon
                        className={cn(
                          "size-4 shrink-0 transition-colors",
                          active
                            ? "text-primary"
                            : "text-muted-foreground group-hover:text-foreground"
                        )}
                        aria-hidden="true"
                      />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span
                              className={cn(
                                "ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-2xs font-semibold tabular-nums",
                                active
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-surface-subtle text-muted-foreground border border-border"
                              )}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  );

                  if (collapsed) {
                    return (
                      <li key={item.id}>
                        <Tooltip>
                          <TooltipTrigger asChild>{linkNode}</TooltipTrigger>
                          <TooltipContent side="right" className="flex items-center gap-2">
                            <span>{item.label}</span>
                            {item.badge && (
                              <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-2xs tabular-nums">
                                {item.badge}
                              </span>
                            )}
                          </TooltipContent>
                        </Tooltip>
                      </li>
                    );
                  }

                  return <li key={item.id}>{linkNode}</li>;
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}

function SidebarBrand({
  collapsed,
  trailing,
}: {
  collapsed: boolean;
  trailing?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex h-14 shrink-0 items-center border-b border-border px-3",
        collapsed ? "justify-center" : "justify-between"
      )}
    >
      <Link
        href="/"
        className="flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
          <FlaskConical className="size-4" aria-hidden="true" />
        </span>
        {!collapsed && (
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold tracking-tight text-foreground">
              LabFlow
            </span>
            <Badge variant="primary" size="sm">
              LIS
            </Badge>
          </div>
        )}
      </Link>
      {!collapsed && trailing}
    </div>
  );
}

export function Sidebar({
  groups = NAVIGATION_GROUPS,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileOpenChange,
  activeLabName = "Apex Diagnostics",
}: SidebarProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const g of groups) {
      initial[g.id] = g.defaultOpen ?? true;
    }
    const matched = findNavMatch(pathname);
    if (matched.group) {
      initial[matched.group.id] = true;
    }
    return initial;
  });

  const [prevPathname, setPrevPathname] = React.useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    const matched = findNavMatch(pathname);
    if (matched.group && !openGroups[matched.group.id]) {
      const groupId = matched.group.id;
      setOpenGroups((prev) => ({ ...prev, [groupId]: true }));
    }
  }

  const handleToggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !(prev[groupId] ?? true),
    }));
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        data-slot="sidebar"
        aria-label="Sidebar"
        className={cn(
          "hidden lg:flex lg:flex-col lg:shrink-0 border-r border-border bg-surface transition-[width] duration-200 ease-in-out",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarBrand
          collapsed={collapsed}
          trailing={
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={onToggleCollapse}
                  aria-label="Collapse sidebar"
                >
                  <PanelLeftClose aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Collapse sidebar</TooltipContent>
            </Tooltip>
          }
        />

        <SidebarNavContent
          groups={groups}
          collapsed={collapsed}
          pathname={pathname}
          openGroups={openGroups}
          onToggleGroup={handleToggleGroup}
        />

        {/* Desktop Sidebar Footer */}
        <div className="shrink-0 border-t border-border p-2.5">
          {collapsed ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="mx-auto flex"
                  onClick={onToggleCollapse}
                  aria-label="Expand sidebar"
                >
                  <PanelLeftOpen aria-hidden="true" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right">Expand sidebar</TooltipContent>
            </Tooltip>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-sm bg-surface-subtle px-2.5 py-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-foreground">
                  {activeLabName}
                </p>
                <p className="text-2xs text-muted-foreground">LabFlow Cloud v1.0</p>
              </div>
              <span
                title="System operational"
                className="size-2 shrink-0 rounded-full bg-success"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={onMobileOpenChange}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay backdrop-blur-[1px] lg:hidden" />
          <DialogPrimitive.Content
            aria-label="Mobile navigation"
            className={cn(
              "fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface shadow-lg lg:hidden",
              "focus:outline-none"
            )}
          >
            <DialogPrimitive.Title className="sr-only">
              LabFlow Navigation Menu
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="sr-only">
              Primary navigation links for LabFlow modules.
            </DialogPrimitive.Description>

            <SidebarBrand
              collapsed={false}
              trailing={
                <DialogPrimitive.Close asChild>
                  <Button variant="ghost" size="icon-sm" aria-label="Close navigation menu">
                    <X aria-hidden="true" />
                  </Button>
                </DialogPrimitive.Close>
              }
            />

            <SidebarNavContent
              groups={groups}
              collapsed={false}
              pathname={pathname}
              openGroups={openGroups}
              onToggleGroup={handleToggleGroup}
              onNavigate={() => onMobileOpenChange(false)}
            />

            <div className="shrink-0 border-t border-border p-3">
              <div className="rounded-sm bg-surface-subtle px-3 py-2">
                <p className="truncate text-xs font-medium text-foreground">
                  {activeLabName}
                </p>
                <p className="text-2xs text-muted-foreground">LabFlow Cloud LIS</p>
              </div>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </>
  );
}
