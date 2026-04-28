import * as React from "react"
import { cn } from "../../lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "critical" | "high" | "medium" | "low" | "category"
}

function Badge({ className, variant = "category", ...props }: BadgeProps) {
  const variants = {
    critical: "bg-urgent-red text-surface border-transparent",
    high: "bg-pending-amber text-civic-ink border-transparent",
    medium: "bg-data-blue text-surface border-transparent",
    low: "bg-active-green text-surface border-transparent",
    category: "bg-surface-elevated text-text-primary border-border border",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-data-blue focus:ring-offset-2",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

export { Badge }
