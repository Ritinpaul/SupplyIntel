import * as React from "react"
import { cn } from "@/lib/utils"

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative overflow-hidden rounded-[20px] backdrop-blur-[12px]",
        // 1. Base Glass background (subtle gradient for volume)
        "bg-gradient-to-br from-white/[0.05] to-[rgba(232,134,12,0.02)]",
        // 2. Outer glow / soft shadows 
        "shadow-[-4px_4px_16px_rgba(0,0,0,0.4),_0_24px_48px_rgba(0,0,0,0.6)]",
        // 3. Subtle borders & Realistic inset top-lighting
        "ring-1 ring-inset ring-white/[0.05]",
        "before:absolute before:inset-0 before:ring-1 before:ring-inset before:ring-white/[0.1] before:rounded-[20px] before:pointer-events-none before:z-10 before:[mask-image:linear-gradient(to_bottom,white_0%,transparent_20%)]",
        // Text defaults mapping to Typography hierarchy
        "text-text-primary",
        className
      )}
      {...props}
    >
      {/* Absolute Noise layer for card texture to separate it from background */}
      <div className="absolute inset-0 z-0 bg-[url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.8%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E')] opacity-[0.03] pointer-events-none mix-blend-overlay"></div>
      
      {/* Content wrapper to float above texture */}
      <div className="relative z-10 w-full h-full">
        {props.children}
      </div>
    </div>
  )
)
Card.displayName = "Card"

const CardHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 p-7 relative z-20", className)}
      {...props}
    />
  )
)
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3
      ref={ref}
      className={cn("font-medium tracking-tight text-text-primary", className)}
      {...props}
    />
  )
)
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("text-sm text-text-secondary font-light", className)}
      {...props}
    />
  )
)
CardDescription.displayName = "CardDescription"

// Content spacing adjusted for 20px radii wrapper
const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-7 pt-0 relative z-20", className)} {...props} />
  )
)
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex items-center p-7 pt-0 relative z-20", className)}
      {...props}
    />
  )
)
CardFooter.displayName = "CardFooter"

export { Card, CardHeader, CardFooter, CardTitle, CardDescription, CardContent }
