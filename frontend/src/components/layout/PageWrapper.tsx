import * as React from "react"
import { cn } from "../../lib/utils"

export interface PageWrapperProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

export function PageWrapper({ className, children, ...props }: PageWrapperProps) {
  return (
    <div
      className={cn("flex-1 p-6 md:p-8 max-w-[1600px] mx-auto w-full", className)}
      {...props}
    >
      {children}
    </div>
  )
}
