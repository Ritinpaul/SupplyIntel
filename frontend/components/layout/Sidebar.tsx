"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BarChart2,
  Bell,
  Box,
  Briefcase,
  Activity,
  FileText,
  Settings,
  Eye,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: BarChart2 },
  { name: "Monitors", href: "/monitors", icon: Eye },
  { name: "Alerts", href: "/alerts", icon: Bell, badge: true },
  { name: "Suppliers", href: "/suppliers", icon: Box },
  { name: "Competitors", href: "/competitors", icon: Activity },
  { name: "Executions", href: "/executions", icon: Briefcase },
  { name: "Reports", href: "/reports", icon: FileText },
]

export function Sidebar() {
  const pathname = usePathname()

  const { data: metrics } = useQuery<{ active_alerts: number }>({
    queryKey: ["sidebar-metrics"],
    queryFn: async () => {
      const { data } = await apiClient.get("/dashboard/metrics")
      return data
    },
    refetchInterval: 30000, // Refresh every 30s
  })

  return (
    <aside className="w-[260px] border-r border-white/[0.04] bg-white/[0.01] backdrop-blur-[20px] h-screen flex flex-col fixed left-0 top-0 shadow-[4px_0_24px_rgba(0,0,0,0.2)] z-30">
      <div className="h-20 flex items-center px-8 border-b border-white/[0.04]">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-primary to-[#4C1D95] flex items-center justify-center text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.5)] group-hover:shadow-[0_0_30px_rgba(139,92,246,0.8)] transition-all">
            S
          </div>
          <span className="font-semibold text-lg tracking-tight text-white group-hover:text-primary transition-colors duration-300 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
            SupplyIntel
          </span>
        </Link>
      </div>

      <div className="p-5 flex-1 mt-4 overflow-y-auto">
        <div className="text-[10px] font-bold text-text-tertiary uppercase tracking-[0.2em] mb-5 px-3">
          Overview
        </div>
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between px-4 py-3 rounded-[12px] text-[13px] font-medium transition-all duration-300",
                  isActive
                    ? "bg-gradient-to-r from-primary/[0.15] to-transparent text-white border-l-2 border-primary shadow-[inset_1px_0_10px_rgba(139,92,246,0.1)]"
                    : "text-text-secondary hover:bg-white/[0.03] hover:text-white"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={cn("w-[18px] h-[18px]", isActive ? "text-primary drop-shadow-[0_0_8px_rgba(139,92,246,0.8)]" : "text-text-tertiary")} />
                  <span className={isActive ? "font-semibold" : ""}>{item.name}</span>
                </div>
                {item.badge && metrics?.active_alerts ? (
                  <div className="flex h-5 items-center justify-center rounded-full bg-danger/20 text-danger px-1.5 min-w-[20px] ml-auto text-[10px] font-bold shadow-[0_0_10px_rgba(244,63,94,0.3)]">
                    {metrics.active_alerts > 99 ? '99+' : metrics.active_alerts}
                  </div>
                ) : item.badge && !metrics ? (
                  <div className="w-1.5 h-1.5 rounded-full bg-danger shadow-[0_0_8px_rgba(244,63,94,0.8)] ml-auto" />
                ) : null}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="p-5">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-[12px] text-[13px] font-medium text-text-secondary hover:bg-white/[0.03] hover:text-white transition-colors group"
        >
          <Settings className="w-[18px] h-[18px] text-text-tertiary group-hover:rotate-45 transition-transform duration-500" />
          System Config
        </Link>
      </div>
    </aside>
  )
}
