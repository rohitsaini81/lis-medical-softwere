"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  LogOut,
  Menu,
  Palette,
  PanelLeft,
  Search,
  Settings,
  User,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Breadcrumbs,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Input,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useToast,
} from "@/components/ui";
import {
  MOCK_CURRENT_USER,
  MOCK_QUICK_SEARCH_RECORDS,
  NAVIGATION_GROUPS,
  buildBreadcrumbsForPath,
  type LaboratoryBranch,
  type ShellNotification,
} from "@/config/navigation";

export interface TopbarProps {
  collapsed: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileSidebar: () => void;
  laboratories: LaboratoryBranch[];
  activeLab: LaboratoryBranch;
  onSelectLab: (labId: string) => void;
  notifications: ShellNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
}

const toneDotClass: Record<ShellNotification["tone"], string> = {
  danger: "bg-danger",
  warning: "bg-warning",
  info: "bg-info",
  success: "bg-success",
};

export function Topbar({
  collapsed,
  onToggleDesktopSidebar,
  onOpenMobileSidebar,
  laboratories,
  activeLab,
  onSelectLab,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
}: TopbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");

  const breadcrumbs = React.useMemo(
    () => buildBreadcrumbsForPath(pathname),
    [pathname]
  );

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Global Cmd/Ctrl + K keyboard shortcut for quick search
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const pageItems = NAVIGATION_GROUPS.flatMap((group) =>
      group.items.map((item) => ({
        id: `nav-${item.id}`,
        category: "Page" as const,
        title: item.label,
        subtitle: `${group.label} · ${item.description ?? ""}`,
        href: item.href,
      }))
    );

    const combined = [...MOCK_QUICK_SEARCH_RECORDS, ...pageItems];
    if (!q) return MOCK_QUICK_SEARCH_RECORDS;
    return combined
      .filter(
        (entry) =>
          entry.title.toLowerCase().includes(q) ||
          entry.subtitle.toLowerCase().includes(q) ||
          entry.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [searchQuery]);

  const handleSelectSearch = (href: string) => {
    setSearchOpen(false);
    setSearchQuery("");
    router.push(href);
  };

  return (
    <>
      <header
        data-slot="topbar"
        className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 sm:px-6"
      >
        {/* Left: Sidebar toggles & Breadcrumbs */}
        <div className="flex min-w-0 items-center gap-2.5">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onOpenMobileSidebar}
            aria-label="Open navigation menu"
            className="lg:hidden"
          >
            <Menu aria-hidden="true" />
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onToggleDesktopSidebar}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                className="hidden lg:inline-flex"
              >
                <PanelLeft aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {collapsed ? "Expand sidebar" : "Collapse sidebar"}
            </TooltipContent>
          </Tooltip>

          <div className="hidden sm:block min-w-0">
            <Breadcrumbs items={breadcrumbs} />
          </div>

          <span className="truncate text-sm font-semibold text-foreground sm:hidden">
            {breadcrumbs[breadcrumbs.length - 1]?.label ?? "LabFlow"}
          </span>
        </div>

        {/* Right: Global search, lab switcher, notifications, profile */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Global Search Trigger */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSearchOpen(true)}
            aria-label="Open global search"
            className="hidden md:inline-flex w-56 lg:w-64 justify-between text-muted-foreground font-normal"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">Search patients, samples...</span>
            </span>
            <kbd className="rounded-xs border border-border bg-surface-subtle px-1.5 py-0.5 font-mono text-2xs text-muted-foreground">
              ⌘K
            </kbd>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setSearchOpen(true)}
            aria-label="Open global search"
            className="md:hidden"
          >
            <Search aria-hidden="true" />
          </Button>

          {/* Laboratory Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                aria-label="Switch active laboratory"
                className="max-w-[190px] sm:max-w-[230px]"
              >
                <Building2 className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="hidden sm:inline truncate">{activeLab.name}</span>
                <span className="sm:hidden font-mono text-xs">{activeLab.code}</span>
                <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72">
              <DropdownMenuLabel>Laboratory Branch (Mock)</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {laboratories.map((lab) => {
                const selected = lab.id === activeLab.id;
                return (
                  <DropdownMenuItem
                    key={lab.id}
                    onClick={() => {
                      onSelectLab(lab.id);
                      toast({
                        tone: "info",
                        title: "Active laboratory switched",
                        description: `${lab.name} (${lab.code})`,
                      });
                    }}
                    className="flex items-start justify-between gap-2 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {lab.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lab.city} · {lab.accreditation}
                      </p>
                    </div>
                    {selected && (
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    )}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative"
              >
                <Bell aria-hidden="true" />
                {unreadCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-inverse-foreground tabular-nums"
                  >
                    {unreadCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-xs font-semibold text-foreground">
                  Notifications
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllNotificationsRead}
                    className="text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <DropdownMenuSeparator />
              {notifications.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-muted-foreground">
                  No notifications right now.
                </div>
              ) : (
                notifications.map((notif) => (
                  <DropdownMenuItem
                    key={notif.id}
                    onClick={() => {
                      onMarkNotificationRead(notif.id);
                      if (notif.href) router.push(notif.href);
                    }}
                    className={cn(
                      "flex items-start gap-2.5 py-2.5",
                      notif.unread && "bg-primary-subtle/40"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        toneDotClass[notif.tone]
                      )}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-medium text-foreground">
                          {notif.title}
                        </p>
                        <span className="shrink-0 text-2xs text-subtle-foreground">
                          {notif.timestamp}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {notif.description}
                      </p>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Profile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Open user profile menu"
                className="flex items-center gap-2 rounded-sm p-1 transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              >
                <Avatar size="sm">
                  <AvatarFallback>{MOCK_CURRENT_USER.initials}</AvatarFallback>
                </Avatar>
                <div className="hidden xl:block text-left leading-tight">
                  <p className="text-xs font-medium text-foreground">
                    {MOCK_CURRENT_USER.name}
                  </p>
                  <p className="text-2xs text-muted-foreground">
                    {MOCK_CURRENT_USER.role}
                  </p>
                </div>
                <ChevronDown
                  className="hidden sm:block size-3.5 text-muted-foreground"
                  aria-hidden="true"
                />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <div className="px-2.5 py-2">
                <p className="text-sm font-medium text-foreground">
                  {MOCK_CURRENT_USER.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {MOCK_CURRENT_USER.role} · {MOCK_CURRENT_USER.registrationId}
                </p>
                <p className="mt-0.5 truncate text-2xs text-subtle-foreground">
                  {MOCK_CURRENT_USER.email}
                </p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/administration/employees">
                  <User aria-hidden="true" />
                  My Profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/administration/settings">
                  <Settings aria-hidden="true" />
                  Laboratory Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/design-system">
                  <Palette aria-hidden="true" />
                  UI Component Showcase
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() =>
                  toast({
                    tone: "info",
                    title: "Mock session action",
                    description: "Authentication will be wired in a later backend phase.",
                  })
                }
              >
                <LogOut aria-hidden="true" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Global Search Dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent size="md" className="p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Global Search</DialogTitle>
            <DialogDescription>
              Search mock patients, sample accession IDs, tests, or jump to a module.
            </DialogDescription>
          </DialogHeader>

          <div className="border-b border-border p-3 pr-11">
            <Input
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search accession ID, patient MRN, test, or page..."
              leftAdornment={<Search aria-hidden="true" />}
              className="border-0 shadow-none focus-visible:shadow-none"
            />
          </div>

          <div className="max-h-80 overflow-y-auto p-2">
            {searchResults.length === 0 ? (
              <EmptyState
                compact
                icon={<Search aria-hidden="true" />}
                title="No matching records"
                description="Try searching by accession ID (LAB-2026), patient name, or module."
              />
            ) : (
              <div className="space-y-1">
                <p className="px-2.5 py-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {searchQuery.trim() ? "Matching Results" : "Quick Access (Mock Data)"}
                </p>
                {searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSearch(item.href)}
                    className="flex w-full items-center justify-between gap-3 rounded-sm px-2.5 py-2 text-left transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.subtitle}
                      </p>
                    </div>
                    <Badge variant="outline" size="sm">
                      {item.category}
                    </Badge>
                  </button>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
