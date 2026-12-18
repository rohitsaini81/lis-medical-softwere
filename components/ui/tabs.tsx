"use client";

import * as React from "react";
import { Tabs as TabsPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export interface TabsListProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  variant?: "underline" | "pill";
}

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ className, variant = "underline", ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    data-slot="tabs-list"
    data-variant={variant}
    className={cn(
      "inline-flex max-w-full items-center overflow-x-auto",
      variant === "underline"
        ? "w-full gap-1 border-b border-border"
        : "gap-1 rounded-md border border-border bg-surface-subtle p-1",
      className
    )}
    {...props}
  />
));
TabsList.displayName = "TabsList";

export interface TabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  variant?: "underline" | "pill";
}

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ className, variant = "underline", ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    data-slot="tabs-trigger"
    className={cn(
      "inline-flex items-center justify-center gap-1.5 whitespace-nowrap text-xs font-medium transition-colors cursor-pointer",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
      "disabled:pointer-events-none disabled:opacity-50",
      "[&_svg]:size-3.5 [&_svg]:shrink-0",
      variant === "underline"
        ? [
            "relative -mb-px border-b-2 border-transparent px-3 py-2.5 text-muted-foreground",
            "hover:text-foreground",
            "data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:font-semibold",
          ]
        : [
            "rounded-sm px-3 py-1.5 text-muted-foreground",
            "hover:text-foreground",
            "data-[state=active]:bg-surface data-[state=active]:text-foreground data-[state=active]:shadow-xs",
          ],
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    data-slot="tabs-content"
    className={cn(
      "mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
      className
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";
