import * as React from "react"
import { cn } from "../../lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  value: string | number
  description?: string
  trend?: {
    value: number
    label: string
    direction: "up" | "down" | "neutral"
  }
}

export function StatCard({ className, title, value, description, trend, ...props }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-6 shadow-sm transition-shadow hover:shadow-md",
        className
      )}
      {...props}
    >
      <h3 className="text-sm font-medium text-text-secondary">{title}</h3>
      {description && <p className="mt-1 text-xs text-text-secondary">{description}</p>}
      <div className="mt-2 flex items-baseline gap-4">
        <span className="font-display text-3xl font-bold text-civic-ink">{value}</span>
        {trend && (
          <div
            className={cn(
              "flex items-center text-sm font-medium",
              trend.direction === "up" ? "text-urgent-red" : "", // Depends on context, assuming up means more issues (bad) or more volunteers (good). Let's use generic green for good, red for bad, or just colors.
              trend.direction === "down" ? "text-active-green" : "",
              trend.direction === "neutral" ? "text-text-secondary" : ""
            )}
          >
            {trend.direction === "up" && <TrendingUp className="mr-1 h-4 w-4" />}
            {trend.direction === "down" && <TrendingDown className="mr-1 h-4 w-4" />}
            {trend.direction === "neutral" && <Minus className="mr-1 h-4 w-4" />}
            {trend.value}%
            <span className="ml-1 text-text-secondary font-normal">{trend.label}</span>
          </div>
        )}
      </div>
    </div>
  )
}
