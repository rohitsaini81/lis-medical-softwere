"use client";

import * as React from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";

export interface SwitchProps
  extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  size?: "sm" | "md";
  label?: string;
  description?: string;
}

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(({ className, size = "md", label, description, id, ...props }, ref) => {
  const generatedId = React.useId();
  const controlId = id ?? generatedId;

  const toggle = (
    <SwitchPrimitive.Root
      ref={ref}
      id={controlId}
      data-slot="switch"
      className={cn(
        "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-150",
        "bg-slate-300 data-[state=checked]:bg-primary",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "h-5 w-9" : "h-6 w-11",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "pointer-events-none block rounded-full bg-surface shadow-xs ring-0 transition-transform duration-150",
          size === "sm"
            ? "size-4 data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0"
            : "size-5 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!label && !description) {
    return toggle;
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="grid gap-0.5">
        {label && (
          <label
            htmlFor={controlId}
            className="text-sm font-medium text-foreground cursor-pointer"
          >
            {label}
          </label>
        )}
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      {toggle}
    </div>
  );
});
Switch.displayName = "Switch";
