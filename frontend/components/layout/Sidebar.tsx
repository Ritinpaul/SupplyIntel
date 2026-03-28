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
    <aside className="w-[260px] border-r border-white/[0.04] h-screen flex flex-col fixed left-0 top-0 z-30"
      style={{ background: "linear-gradient(180deg, rgba(13,9,7,0.98) 0%, rgba(13,9,7,1) 100%)", backdropFilter: "blur(20px)" }}>
      <div className="h-20 flex items-center px-8 border-b border-white/[0.05]">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-[14px] bg-gradient-to-br from-[#E8860C] to-[#B45309] flex items-center justify-center text-white font-black text-lg shadow-[0_0_24px_rgba(232,134,12,0.4)] transition-all hover:shadow-[0_0_32px_rgba(232,134,12,0.6)]">
            S
          </div>
          <span className="font-bold text-lg tracking-tight text-white group-hover:text-[#E8860C] transition-colors duration-300">
            SupplyIntel
          </span>
        </Link>
      </div>

      <div className="p-5 flex-1 mt-4 overflow-y-auto">
        <div className="text-[10px] font-bold text-white/25 uppercase tracking-[0.2em] mb-5 px-3">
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
                  "flex items-center justify-between px-4 py-3 rounded-[14px] text-[13px] font-semibold transition-all duration-300 group",
                  isActive
                    ? "bg-gradient-to-r from-[#E8860C]/15 to-transparent text-[#E8860C]"
                    : "text-white/50 hover:bg-white/[0.03] hover:text-white"
                )}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={cn("w-[18px] h-[18px] transition-all", isActive ? "text-[#E8860C] drop-shadow-[0_0_6px_rgba(232,134,12,0.6)]" : "text-white/30 group-hover:text-white/60")} />
                  <span>{item.name}</span>
                </div>
                {item.badge && metrics?.active_alerts ? (
                  <div className="flex h-5 items-center justify-center rounded-full bg-danger/20 text-danger px-1.5 min-w-[20px] ml-auto text-[10px] font-bold shadow-[0_0_10px_rgba(244,63,94,0.4)]">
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
          className="flex items-center gap-3 px-4 py-3 rounded-[14px] text-[13px] font-semibold text-white/40 hover:bg-white/[0.03] hover:text-white transition-colors group"
        >
          <Settings className="w-[18px] h-[18px] text-white/25 group-hover:rotate-45 transition-transform duration-500" />
          System Config
        </Link>
      </div>
    </aside>
  )
}
