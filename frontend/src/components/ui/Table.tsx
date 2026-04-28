import * as React from "react"
import { cn } from "../../lib/utils"
import { ChevronUp, ChevronDown } from "lucide-react"

export function Table({ className, ...props }: React.HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-auto rounded-xl border border-border bg-surface shadow-sm">
      <table className={cn("w-full caption-bottom text-sm", className)} {...props} />
    </div>
  )
}

export function TableHeader({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn("border-b border-border bg-surface-elevated", className)} {...props} />
}

export function TableBody({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />
}

export function TableRow({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        "border-b border-border transition-colors hover:bg-surface-elevated/50 data-[state=selected]:bg-surface-elevated",
        className
      )}
      {...props}
    />
  )
}

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  sortable?: boolean
  sortDirection?: "asc" | "desc" | null
}

export function TableHead({ className, sortable, sortDirection, children, ...props }: TableHeadProps) {
  return (
    <th
      className={cn(
        "h-12 px-4 text-left align-middle font-medium text-text-secondary [&:has([role=checkbox])]:pr-0",
        sortable && "cursor-pointer select-none hover:text-text-primary",
        className
      )}
      {...props}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        {sortable && (
          <span className="flex flex-col">
            <ChevronUp className={cn("h-3 w-3 -mb-1", sortDirection === "asc" ? "text-civic-ink" : "text-border")} />
            <ChevronDown className={cn("h-3 w-3", sortDirection === "desc" ? "text-civic-ink" : "text-border")} />
          </span>
        )}
      </div>
    </th>
  )
}

export function TableCell({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn("p-4 align-middle text-text-primary [&:has([role=checkbox])]:pr-0", className)}
      {...props}
    />
  )
}

export function TablePagination({ className }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center justify-between px-4 py-3 border-t border-border", className)}>
      <div className="text-sm text-text-secondary">
        Showing 1 to 10 of 97 results
      </div>
      <div className="flex space-x-2">
        <button className="rounded border border-border px-3 py-1 text-sm text-text-secondary hover:bg-surface-elevated disabled:opacity-50">
          Previous
        </button>
        <button className="rounded border border-border px-3 py-1 text-sm text-text-secondary hover:bg-surface-elevated disabled:opacity-50">
          Next
        </button>
      </div>
    </div>
  )
}
