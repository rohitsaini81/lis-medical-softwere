import * as React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import type { TableDensity } from "@/lib/design-tokens";

const densityCellClasses: Record<TableDensity, string> = {
  compact: "py-2 px-3",
  default: "py-2.5 px-3.5",
  relaxed: "py-3.5 px-4",
};

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  density?: TableDensity;
  containerClassName?: string;
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, containerClassName, density = "default", ...props }, ref) => (
    <div
      data-slot="table-container"
      data-density={density}
      className={cn(
        "relative w-full overflow-x-auto rounded-md border border-border bg-surface shadow-xs",
        containerClassName
      )}
    >
      <table
        ref={ref}
        data-slot="table"
        className={cn("w-full caption-bottom text-sm border-collapse", className)}
        {...props}
      />
    </div>
  )
);
Table.displayName = "Table";

export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <thead
    ref={ref}
    data-slot="table-header"
    className={cn(
      "bg-surface-subtle border-b border-border [&_tr]:hover:bg-surface-subtle",
      className
    )}
    {...props}
  />
));
TableHeader.displayName = "TableHeader";

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody
    ref={ref}
    data-slot="table-body"
    className={cn("divide-y divide-border-subtle [&_tr:last-child]:border-0", className)}
    {...props}
  />
));
TableBody.displayName = "TableBody";

export const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    data-slot="table-footer"
    className={cn(
      "border-t border-border bg-surface-subtle/60 font-medium text-foreground-secondary",
      className
    )}
    {...props}
  />
));
TableFooter.displayName = "TableFooter";

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean }
>(({ className, selected, ...props }, ref) => (
  <tr
    ref={ref}
    data-slot="table-row"
    data-selected={selected || undefined}
    className={cn(
      "transition-colors duration-100 hover:bg-surface-hover",
      "data-[selected=true]:bg-primary-subtle/70",
      className
    )}
    {...props}
  />
));
TableRow.displayName = "TableRow";

export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => (
  <th
    ref={ref}
    data-slot="table-head"
    className={cn(
      "h-9 px-3.5 text-left align-middle text-xs font-semibold tracking-wide uppercase text-muted-foreground whitespace-nowrap",
      "[&:has([role=checkbox])]:w-10 [&:has([role=checkbox])]:pr-0",
      className
    )}
    {...props}
  />
));
TableHead.displayName = "TableHead";

export type SortDirection = "asc" | "desc" | null;

export interface SortableTableHeadProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {
  sortDirection?: SortDirection;
  onSort?: () => void;
  align?: "left" | "right" | "center";
}

export function SortableTableHead({
  children,
  sortDirection = null,
  onSort,
  align = "left",
  className,
  ...props
}: SortableTableHeadProps) {
  const ariaSort =
    sortDirection === "asc"
      ? "ascending"
      : sortDirection === "desc"
        ? "descending"
        : "none";

  return (
    <TableHead aria-sort={ariaSort} className={cn("p-0", className)} {...props}>
      <button
        type="button"
        onClick={onSort}
        className={cn(
          "flex h-9 w-full items-center gap-1.5 px-3.5 text-xs font-semibold tracking-wide uppercase transition-colors cursor-pointer",
          "hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
          sortDirection ? "text-foreground" : "text-muted-foreground",
          align === "right" && "justify-end",
          align === "center" && "justify-center"
        )}
      >
        <span>{children}</span>
        {sortDirection === "asc" ? (
          <ArrowUp className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        ) : sortDirection === "desc" ? (
          <ArrowDown className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        ) : (
          <ArrowUpDown className="size-3.5 shrink-0 opacity-50" aria-hidden="true" />
        )}
      </button>
    </TableHead>
  );
}

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement> & { density?: TableDensity }
>(({ className, density = "default", ...props }, ref) => (
  <td
    ref={ref}
    data-slot="table-cell"
    className={cn(
      "align-middle text-sm text-foreground-secondary",
      "[&:has([role=checkbox])]:w-10 [&:has([role=checkbox])]:pr-0",
      densityCellClasses[density],
      className
    )}
    {...props}
  />
));
TableCell.displayName = "TableCell";

export const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption
    ref={ref}
    data-slot="table-caption"
    className={cn("py-2.5 text-xs text-muted-foreground", className)}
    {...props}
  />
));
TableCaption.displayName = "TableCaption";
