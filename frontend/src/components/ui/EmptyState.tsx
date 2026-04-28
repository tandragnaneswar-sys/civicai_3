import * as React from "react"
import { cn } from "../../lib/utils"
import { Button } from "./Button"
import { Inbox } from "lucide-react"

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description: string
  icon?: React.ReactNode
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({ 
  className, 
  title, 
  description, 
  icon, 
  actionLabel, 
  onAction, 
  ...props 
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[400px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-surface p-8 text-center animate-in fade-in duration-500",
        className
      )}
      {...props}
    >
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-surface-elevated text-text-secondary">
        {icon || <Inbox className="h-8 w-8" />}
      </div>
      <h3 className="mb-2 font-display text-xl font-bold text-civic-ink">{title}</h3>
      <p className="mb-6 max-w-sm text-sm text-text-secondary">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
