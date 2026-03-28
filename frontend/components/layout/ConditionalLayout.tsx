"use client"

import { usePathname } from "next/navigation"
import { AppShell } from "@/components/layout/AppShell"
import { useAuthStore } from "@/lib/stores/auth-store"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

const PUBLIC_PATHS = ["/", "/login", "/signup"]

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { isAuthenticated } = useAuthStore()
  const router = useRouter()

  const isPublicPath = PUBLIC_PATHS.includes(pathname)

  useEffect(() => {
    // Redirect to login if accessing app pages without auth
    if (!isPublicPath && !isAuthenticated) {
      router.push("/login")
    }
  }, [isPublicPath, isAuthenticated, router])

  if (isPublicPath) {
    return <>{children}</>
  }

  if (!isAuthenticated) {
    return null // Will redirect via useEffect
  }

  return <AppShell>{children}</AppShell>
}
