import * as React from "react"
import { cn } from "../../lib/utils"
import { Badge } from "./Badge"
import { MapPin, Clock } from "lucide-react"

export interface IssueCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  urgency: "critical" | "high" | "medium" | "low"
  category: string
  location: string
  timeAgo: string
}

export function IssueCard({ className, title, urgency, category, location, timeAgo, ...props }: IssueCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-xl border border-border bg-surface p-4 shadow-sm transition-shadow hover:shadow-md cursor-pointer",
        className
      )}
      {...props}
    >
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-display font-bold text-civic-ink line-clamp-2 pr-2">{title}</h4>
        <Badge variant={urgency} className="uppercase shrink-0">{urgency}</Badge>
      </div>
      
      <div className="flex flex-wrap gap-2 mb-4">
        <Badge variant="category">{category}</Badge>
      </div>

      <div className="mt-auto flex items-center justify-between text-xs text-text-secondary pt-3 border-t border-border">
        <div className="flex items-center">
          <MapPin className="mr-1 h-3 w-3" />
          <span className="truncate max-w-[120px]">{location}</span>
        </div>
        <div className="flex items-center">
          <Clock className="mr-1 h-3 w-3" />
          <span>{timeAgo}</span>
        </div>
      </div>
    </div>
  )
}
