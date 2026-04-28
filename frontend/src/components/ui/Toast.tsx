import * as React from "react"
import { cn } from "../../lib/utils"
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react"

export interface ToastProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "success" | "error" | "warning" | "info"
  title: string
  description?: string
  onClose?: () => void
}

export function Toast({ className, variant = "info", title, description, onClose, ...props }: ToastProps) {
  const variants = {
    success: { wrapper: "border-active-green bg-surface", icon: <CheckCircle2 className="h-5 w-5 text-active-green" /> },
    error: { wrapper: "border-urgent-red bg-surface", icon: <AlertCircle className="h-5 w-5 text-urgent-red" /> },
    warning: { wrapper: "border-pending-amber bg-surface", icon: <AlertTriangle className="h-5 w-5 text-pending-amber" /> },
    info: { wrapper: "border-data-blue bg-surface", icon: <Info className="h-5 w-5 text-data-blue" /> },
  }

  return (
    <div
      className={cn(
        "pointer-events-auto flex w-full max-w-md rounded-lg border-l-4 border-t border-r border-b border-y-border border-r-border p-4 shadow-lg transition-all",
        variants[variant].wrapper,
        className
      )}
      {...props}
    >
      <div className="flex shrink-0">{variants[variant].icon}</div>
      <div className="ml-3 flex-1 pt-0.5">
        <p className="text-sm font-medium text-text-primary">{title}</p>
        {description && <p className="mt-1 text-sm text-text-secondary">{description}</p>}
      </div>
      {onClose && (
        <div className="ml-4 flex shrink-0">
          <button
            onClick={onClose}
            className="inline-flex rounded-md text-text-secondary hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-data-blue"
          >
            <span className="sr-only">Close</span>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
