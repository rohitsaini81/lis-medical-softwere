import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

export const inputVariants = cva(
  [
    "flex w-full rounded-sm border bg-surface text-foreground transition-colors duration-150",
    "placeholder:text-subtle-foreground",
    "file:border-0 file:bg-transparent file:text-xs file:font-medium file:text-foreground",
    "focus-visible:outline-none focus-visible:border-primary focus-visible:shadow-focus",
    "disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-muted-foreground disabled:opacity-75",
  ],
  {
    variants: {
      size: {
        sm: "h-8 px-2.5 text-xs",
        md: "h-9 px-3 text-sm",
        lg: "h-10 px-3.5 text-sm",
      },
      error: {
        true: "border-danger focus-visible:border-danger focus-visible:shadow-focus-danger",
        false: "border-border-strong hover:border-slate-400",
      },
    },
    defaultVariants: {
      size: "md",
      error: false,
    },
  }
);

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    VariantProps<typeof inputVariants> {
  leftAdornment?: React.ReactNode;
  rightAdornment?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      type = "text",
      size,
      error,
      leftAdornment,
      rightAdornment,
      ...props
    },
    ref
  ) => {
    if (leftAdornment || rightAdornment) {
      return (
        <div className={cn("relative flex items-center w-full", containerClassName)}>
          {leftAdornment && (
            <span className="pointer-events-none absolute left-3 flex items-center text-muted-foreground [&_svg]:size-4">
              {leftAdornment}
            </span>
          )}
          <input
            ref={ref}
            type={type}
            data-slot="input"
            aria-invalid={error || undefined}
            className={cn(
              inputVariants({ size, error }),
              leftAdornment && "pl-9",
              rightAdornment && "pr-9",
              className
            )}
            {...props}
          />
          {rightAdornment && (
            <span className="absolute right-3 flex items-center text-muted-foreground [&_svg]:size-4">
              {rightAdornment}
            </span>
          )}
        </div>
      );
    }

    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        aria-invalid={error || undefined}
        className={cn(inputVariants({ size, error }), className)}
        {...props}
      />
    );
  }
);

Input.displayName = "Input";
