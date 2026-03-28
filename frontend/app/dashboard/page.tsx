"use client"

import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import { Alert, DashboardMetrics } from "@/types/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { PriceTrendChart } from "@/components/charts/PriceTrendChart"
import { RiskDistributionChart } from "@/components/charts/RiskDistributionChart"
import { AlertCard } from "@/components/domain/AlertCard"
import { formatCompactNumber, cn } from "@/lib/utils"
import { BarChart2, AlertTriangle, Shield, Briefcase, TrendingUp, Activity } from "lucide-react"

export default function DashboardPage() {
  const { data: metrics, isLoading: isMetricsLoading, isError: isMetricsError } = useQuery<DashboardMetrics>({
    queryKey: ["dashboard-metrics"],
    queryFn: async () => {
      const { data } = await apiClient.get("/intelligence/dashboard-summary")
      return data
    },
    retry: 1
  })

  const { data: alerts, isLoading: isAlertsLoading } = useQuery<Alert[]>({
    queryKey: ["alerts-recent"],
    queryFn: async () => {
      const { data } = await apiClient.get("/alerts/?limit=5")
      // Backend returns paginated: { total, items } — extract items
      return Array.isArray(data) ? data : (data.items ?? [])
    }
  })

  return (
    <div className="space-y-8 animate-fade-in relative z-10">
      {/* ─── Header ────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-white">Intelligence Engine</h1>
          <p className="text-[14px] font-medium text-white/40 mt-0.5">Autonomous telemetry & procurement execution.</p>
        </div>
        <div className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#10B981] bg-[#10B981]/[0.08] px-4 py-2 rounded-full border border-[#10B981]/20">
          <span className="w-2 h-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981] animate-pulse" />
          Sync Active
        </div>
      </div>

      {/* ─── Error State ───────────────────────────── */}
      {isMetricsError ? (
        <div className="bg-[#F43F5E]/10 border border-[#F43F5E]/20 rounded-2xl p-6 text-center">
          <p className="text-[#F43F5E] font-bold mb-1 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#F43F5E] animate-pulse" />
            Backend API is unreachable
          </p>
          <p className="text-[13px] text-white/40">
            Start the FastAPI server on port 8000 or enable mocks in .env.local
          </p>
        </div>
      ) : (
        <>
          {/* ─── Metric Cards ────────────────────────── */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Monitored Entities"
              value={metrics?.total_monitors ?? "-"}
              loading={isMetricsLoading}
              icon={BarChart2}
              accentColor="#E8860C"
            />
            <MetricCard
              title="Active Anomalies"
              value={metrics?.active_alerts ?? "-"}
              loading={isMetricsLoading}
              trend="+3 from baseline"
              icon={AlertTriangle}
              accentColor="#F59E0B"
            />
            <MetricCard
              title="Critical Risks"
              value={metrics?.critical_alerts ?? "-"}
              loading={isMetricsLoading}
              icon={Shield}
              accentColor="#F43F5E"
              isDanger
            />
            <MetricCard
              title="Execution Queue"
              value={metrics?.pending_executions ?? "-"}
              loading={isMetricsLoading}
              icon={Briefcase}
              accentColor="#10B981"
            />
          </div>
        </>
      )}

      {/* ─── Charts Row ─────────────────────────────── */}
      <div className="grid gap-5 md:grid-cols-7">
        <div className="col-span-4 rounded-[24px] p-6 min-h-[420px] flex flex-col border border-white/[0.06]"
          style={{ background: "linear-gradient(135deg, rgba(232,134,12,0.04) 0%, rgba(255,255,255,0.015) 100%)" }}>
          <div className="mb-4">
            <h3 className="text-[17px] font-extrabold text-white mb-0.5">Global Price vs Benchmarks</h3>
            <p className="text-[12px] text-white/30 font-medium">Aggregated pricing trends across tracked materials (30D)</p>
          </div>
          <div className="flex-1 min-h-0">
            <PriceTrendChart />
          </div>
        </div>

        <div className="col-span-3 rounded-[24px] p-6 min-h-[420px] flex flex-col border border-white/[0.06]"
          style={{ background: "rgba(255,255,255,0.02)" }}>
          <div className="mb-4">
            <h3 className="text-[17px] font-extrabold text-white mb-0.5">Network Risk Distribution</h3>
            <p className="text-[12px] text-white/30 font-medium">Supplier health mapping</p>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <RiskDistributionChart />
          </div>
        </div>
      </div>

      {/* ─── Recent Triage ────────────────────────── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <h2 className="text-[18px] font-extrabold text-white">Recent Triage</h2>
          <a href="/alerts" className="text-[13px] text-[#E8860C] hover:text-white font-bold transition-colors uppercase tracking-wider flex items-center gap-1.5">
            View All →
          </a>
        </div>

        {isAlertsLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full bg-white/[0.02] border border-white/[0.05] rounded-2xl" />
            <Skeleton className="h-28 w-full bg-white/[0.02] border border-white/[0.05] rounded-2xl" />
          </div>
        ) : (
          <div className="space-y-0">
            {alerts?.map((alert) => (
              <AlertCard key={alert._id} alert={alert} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function MetricCard({ title, value, detail, loading, trend, className, icon: Icon, accentColor, isDanger }: any) {
  return (
    <div
      className={cn(
        "rounded-[20px] p-6 border border-white/[0.06] transition-all duration-300 hover:-translate-y-1 group overflow-hidden relative",
        isDanger && "border-[#F43F5E]/20",
        className
      )}
      style={{
        background: isDanger
          ? "linear-gradient(135deg, rgba(244,63,94,0.08) 0%, rgba(255,255,255,0.015) 100%)"
          : "rgba(255,255,255,0.02)",
        boxShadow: isDanger ? "0 8px 32px rgba(244,63,94,0.1)" : undefined,
      }}
    >
      {/* Subtle hover glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: `radial-gradient(circle at 50% 100%, ${accentColor}10 0%, transparent 70%)` }} />

      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[11px] font-bold text-white/35 uppercase tracking-[0.15em]">{title}</span>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: `${accentColor}15` }}>
            <Icon className="w-[18px] h-[18px]" style={{ color: accentColor }} />
          </div>
        </div>

        {loading ? (
          <Skeleton className="h-10 w-24 bg-white/[0.05] rounded-lg" />
        ) : (
          <div className="text-[40px] font-extrabold tracking-tighter text-white leading-none mb-1">
            {typeof value === 'number' && title.includes('Spend') ? formatCompactNumber(value) : value}
          </div>
        )}

        <div className="min-h-[20px] mt-2">
          {(detail || trend) && (
            <p className="text-[12px] font-semibold text-white/30">
              {trend && <span className="text-[#10B981] mr-1.5">{trend}</span>}
              {detail}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
