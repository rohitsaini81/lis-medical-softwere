import * as React from "react";

import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error = false, ...props }, ref) => (
    <textarea
      ref={ref}
      data-slot="textarea"
      aria-invalid={error || undefined}
      className={cn(
        "flex min-h-[84px] w-full rounded-sm border bg-surface px-3 py-2 text-sm text-foreground transition-colors duration-150",
        "placeholder:text-subtle-foreground",
        "focus-visible:outline-none focus-visible:border-primary focus-visible:shadow-focus",
        "disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-muted-foreground disabled:opacity-75",
        error
          ? "border-danger focus-visible:border-danger focus-visible:shadow-focus-danger"
          : "border-border-strong hover:border-slate-400",
        className
      )}
      {...props}
    />
  )
);

Textarea.displayName = "Textarea";
