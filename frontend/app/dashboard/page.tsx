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
    <div className="space-y-10 animate-fade-in relative z-10">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-white drop-shadow-[0_2px_15px_rgba(255,255,255,0.1)]">Intelligence Engine</h1>
          <p className="text-[15px] font-medium text-text-secondary mt-1 tracking-wide">Autonomous telemetry & procurement execution.</p>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#6EE7B7] bg-success/[0.08] px-3 py-1.5 rounded-full border border-success/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
          <span className="w-1.5 h-1.5 rounded-full bg-success shadow-[0_0_8px_#10B981] animate-pulse-slow" />
          Sync Active
        </div>
      </div>

      {isMetricsError ? (
        <div className="bg-danger/10 border border-danger/20 rounded-xl p-6 text-center shadow-sm">
          <p className="text-danger font-medium mb-1 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
            Backend API is unreachable
          </p>
          <p className="text-[13px] text-text-tertiary">
            Start the FastAPI server on port 8000 or enable mocks in .env.local
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <MetricCard title="Monitored Entities" value={metrics?.total_monitors ?? "-"} loading={isMetricsLoading} />
          <MetricCard title="Active Anomalies" value={metrics?.active_alerts ?? "-"} loading={isMetricsLoading} trend="+3 from baseline" />
          <MetricCard 
            title="Critical Risks" 
            value={metrics?.critical_alerts ?? "-"} 
            loading={isMetricsLoading} 
            glowColor="rgba(244,63,94,0.15)"
            className="ring-danger/30 shadow-[0_4px_24px_rgba(244,63,94,0.15)] bg-gradient-to-br from-danger/[0.08] to-transparent"
          />
          <MetricCard title="Execution Queue" value={metrics?.pending_executions ?? "-"} loading={isMetricsLoading} />
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-7">
        <Card className="col-span-4 h-[420px] flex flex-col pt-1">
          <CardHeader className="pb-0" style={{ zIndex: 10 }}>
            <div>
              <CardTitle className="text-lg">Global Price vs Benchmarks</CardTitle>
              <p className="text-[13px] text-text-tertiary mt-1 font-medium">Aggregated pricing trends across tracked materials (30D)</p>
            </div>
          </CardHeader>
          <CardContent className="flex-1 min-h-0 pt-6 pl-0 pr-6 pb-2" style={{ zIndex: 5 }}>
            <PriceTrendChart />
          </CardContent>
        </Card>
        
        <Card className="col-span-3 h-[420px] flex flex-col">
          <CardHeader className="pb-0">
            <CardTitle className="text-lg">Network Risk Distribution</CardTitle>
            <p className="text-[13px] text-text-tertiary mt-1 font-medium">Supplier health mapping</p>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center pt-4">
            <RiskDistributionChart />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-5 pt-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/[0.05]">
          <h2 className="text-lg font-bold tracking-tight text-white/90">Recent Triage</h2>
          <a href="/alerts" className="text-[13px] text-primary hover:text-white font-semibold transition-colors uppercase tracking-wider">
            View All &rarr;
          </a>
        </div>
        
        {isAlertsLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full bg-white/[0.02] border border-white/[0.05]" />
            <Skeleton className="h-32 w-full bg-white/[0.02] border border-white/[0.05]" />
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

function MetricCard({ title, value, detail, loading, trend, className, glowColor }: any) {
  return (
    <Card className={cn("flex flex-col overflow-hidden group hover:-translate-y-1 transition-transform duration-300", className)} style={glowColor ? { boxShadow: `0 8px 32px ${glowColor}` } : {}}>
      <CardHeader className="pb-2">
        <CardTitle className="text-[13px] font-bold text-text-tertiary uppercase tracking-widest">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-end">
        {loading ? (
          <Skeleton className="h-10 w-24 bg-white/[0.05]" />
        ) : (
          <div className="text-[42px] font-bold tracking-tighter text-white drop-shadow-md leading-none mb-1">
            {typeof value === 'number' && title.includes('Spend') ? formatCompactNumber(value) : value}
          </div>
        )}
        <div className="min-h-[20px] mt-2">
          {(detail || trend) && (
            <p className="text-[12px] font-semibold text-text-tertiary">
              {trend && <span className="text-success drop-shadow-[0_0_5px_rgba(16,185,129,0.5)] mr-1.5">{trend}</span>}
              {detail}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
