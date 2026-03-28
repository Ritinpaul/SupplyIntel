import * as React from "react"
import { cn } from "@/lib/utils"

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "danger" | "success" | "glass";
  size?: "default" | "sm" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-[12px] text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40",
          {
            // The Premium Glowing Default Button (only sparingly used)
            "bg-gradient-to-r from-[#E8860C] to-[#B45309] text-white shadow-[0_4px_20px_rgba(232,134,12,0.3)] hover:shadow-[0_8px_32px_rgba(232,134,12,0.45)] hover:-translate-y-0.5 active:translate-y-0 ring-1 ring-white/10 ring-inset": variant === "default",
            // Glassmorphism button
            "bg-white/[0.05] backdrop-blur-md border border-white/10 hover:bg-white/[0.1] text-text-primary shadow-sm hover:shadow-md transition-shadow": variant === "glass",
            "border border-white/[0.1] text-white/80 hover:bg-white/[0.04] hover:border-[#E8860C]/30 active:bg-white/[0.06]": variant === "outline",
            "hover:bg-white/5 text-text-primary": variant === "ghost",
            "bg-danger/[0.15] text-[#FDA4AF] ring-1 ring-danger/30 ring-inset hover:bg-danger/20 hover:shadow-[0_0_15px_rgba(244,63,94,0.3)]": variant === "danger",
            "bg-success/[0.15] text-[#6EE7B7] ring-1 ring-success/30 ring-inset hover:bg-success/20 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]": variant === "success",
            "h-10 px-5 py-2": size === "default",
            "h-8 rounded-[10px] px-4 text-xs": size === "sm",
            "h-12 rounded-[14px] px-8 text-base": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
