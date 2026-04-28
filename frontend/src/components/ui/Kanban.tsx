import * as React from "react"
import { cn } from "../../lib/utils"

export interface KanbanBoardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export function KanbanBoard({ className, children, ...props }: KanbanBoardProps) {
  return (
    <div
      className={cn("flex h-full w-full items-start space-x-4 overflow-x-auto pb-4", className)}
      {...props}
    >
      {children}
    </div>
  )
}

export interface KanbanColumnProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  count?: number
  children: React.ReactNode
}

export function KanbanColumn({ className, title, count, children, ...props }: KanbanColumnProps) {
  return (
    <div
      className={cn(
        "flex h-full max-h-full min-w-[300px] w-[300px] flex-col rounded-xl bg-surface-elevated/50 p-3",
        className
      )}
      {...props}
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <h3 className="font-display text-sm font-semibold text-text-primary uppercase tracking-wider">{title}</h3>
        {count !== undefined && (
          <span className="flex h-5 items-center justify-center rounded-full bg-border px-2 text-xs font-medium text-text-secondary">
            {count}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto min-h-[150px]">
        {children}
      </div>
    </div>
  )
}

export interface KanbanCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
  draggable?: boolean
}

export function KanbanCard({ className, children, draggable = true, ...props }: KanbanCardProps) {
  return (
    <div
      draggable={draggable}
      className={cn(
        "group relative cursor-grab active:cursor-grabbing rounded-lg border border-border bg-surface p-3 shadow-sm transition-all hover:border-data-blue hover:shadow-md",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-data-blue",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
