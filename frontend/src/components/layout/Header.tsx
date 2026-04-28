import * as React from "react"
import { cn } from "../../lib/utils"
import { Bell, User, LogOut } from "lucide-react"

export interface HeaderProps extends React.HTMLAttributes<HTMLElement> {
  breadcrumbs?: { label: string; href?: string }[]
  unreadNotifications?: number
  onLogout?: () => void
}

export function Header({ className, breadcrumbs = [], unreadNotifications = 0, onLogout, ...props }: HeaderProps) {
  return (
    <header
      className={cn(
        "flex h-16 w-full items-center justify-between border-b border-border bg-surface px-6",
        className
      )}
      {...props}
    >
      <nav aria-label="Breadcrumb" className="flex items-center text-sm font-medium text-text-secondary">
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={crumb.label}>
            {index > 0 && <span className="mx-2 text-border">/</span>}
            {crumb.href ? (
              <a href={crumb.href} className="hover:text-text-primary transition-colors">
                {crumb.label}
              </a>
            ) : (
              <span className="text-text-primary">{crumb.label}</span>
            )}
          </React.Fragment>
        ))}
      </nav>

      <div className="flex items-center space-x-4">
        <button className="relative rounded-full p-2 text-text-secondary hover:bg-surface-elevated hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-data-blue">
          <Bell className="h-5 w-5" />
          {unreadNotifications > 0 && (
            <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-urgent-red text-[10px] font-bold text-surface">
              {unreadNotifications > 9 ? "9+" : unreadNotifications}
            </span>
          )}
        </button>
        <div className="h-6 w-px bg-border mx-2" />
        <button 
          onClick={onLogout}
          className="flex items-center space-x-2 rounded-md px-3 py-1.5 text-sm font-medium text-text-secondary hover:bg-surface-elevated hover:text-urgent-red transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
        <button className="flex h-8 w-8 items-center justify-center rounded-full bg-border text-text-secondary hover:text-text-primary focus:outline-none focus:ring-2 focus:ring-data-blue">
          <User className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}
