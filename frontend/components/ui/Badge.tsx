import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "warning" | "danger" | "success" | "outline" | "glass";
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-[8px] border px-2.5 py-1 text-[11px] font-semibold tracking-wider uppercase transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "bg-[#E8860C]/10 text-[#FBBF24] ring-1 ring-[#E8860C]/20 ring-inset shadow-[0_0_12px_rgba(232,134,12,0.15)]": variant === "default",
          "border-warning/20 bg-warning/10 text-warning": variant === "warning",
          "border-danger/20 bg-danger/10 text-danger shadow-[0_0_10px_rgba(244,63,94,0.2)]": variant === "danger",
          "border-success/20 bg-success/10 text-[#6EE7B7] shadow-[0_0_10px_rgba(16,185,129,0.2)]": variant === "success",
          "border-white/10 text-text-secondary bg-transparent": variant === "outline",
          "border-white/[0.05] text-text-primary bg-white/[0.05] backdrop-blur-md": variant === "glass",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
