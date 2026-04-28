import * as React from "react"
import { cn } from "../../lib/utils"
import { LayoutDashboard, FileText, Users, BarChart2, Settings, Menu, X } from "lucide-react"

export interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {
  role?: "super_admin" | "ngo_admin" | "volunteer"
}

export function Sidebar({ className, role = "ngo_admin", ...props }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false)

  const navItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", roles: ["super_admin", "ngo_admin"] },
    { icon: FileText, label: "Issues", href: "/issues", roles: ["super_admin", "ngo_admin"] },
    { icon: Users, label: "Volunteers", href: "/volunteers", roles: ["ngo_admin"] },
    { icon: BarChart2, label: "Analytics", href: "/analytics", roles: ["super_admin", "ngo_admin"] },
    { icon: Settings, label: "Settings", href: "/settings", roles: ["super_admin", "ngo_admin"] },
  ]

  const filteredItems = navItems.filter((item) => item.roles.includes(role))

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-border bg-surface-elevated transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
        className
      )}
      {...props}
    >
      <div className="flex h-16 items-center justify-between px-4 border-b border-border">
        {!isCollapsed && <span className="font-display text-lg font-bold text-civic-ink">CivicAI</span>}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="rounded p-1 text-text-secondary hover:bg-border hover:text-text-primary"
          aria-label="Toggle sidebar"
        >
          {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-2">
        {filteredItems.map((item) => (
          <a
            key={item.label}
            href={item.href}
            className={cn(
              "flex items-center rounded-md px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-border hover:text-text-primary",
              isCollapsed && "justify-center px-0"
            )}
            title={isCollapsed ? item.label : undefined}
          >
            <item.icon className={cn("h-5 w-5 flex-shrink-0", !isCollapsed && "mr-3")} />
            {!isCollapsed && <span>{item.label}</span>}
          </a>
        ))}
      </nav>
      
      <div className="p-4 border-t border-border">
        {!isCollapsed ? (
          <div className="text-xs text-text-secondary">Logged in as {role.replace('_', ' ')}</div>
        ) : (
          <div className="mx-auto h-8 w-8 rounded-full bg-border" />
        )}
      </div>
    </aside>
  )
}
