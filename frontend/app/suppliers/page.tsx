"use client"

import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import { Monitor } from "@/types/api"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Globe, AlertTriangle, ShieldCheck } from "lucide-react"
import Link from "next/link"

export default function SuppliersPage() {
  const { data, isLoading } = useQuery<{ items: Monitor[]; total: number }>({
    queryKey: ["monitors-all-suppliers"],
    queryFn: async () => {
      const { data } = await apiClient.get("/monitors/?limit=200")
      return data
    },
  })

  const monitors = data?.items ?? []

  // Group monitors by hostname (supplier domain)
  const suppliersMap = new Map<string, Monitor[]>()
  
  monitors.forEach(m => {
    try {
      const url = new URL(m.supplier_url)
      const host = url.hostname.replace('www.', '')
      
      if (!suppliersMap.has(host)) {
        suppliersMap.set(host, [])
      }
      suppliersMap.get(host)!.push(m)
    } catch {
      const host = "Unknown URLs"
      if (!suppliersMap.has(host)) suppliersMap.set(host, [])
      suppliersMap.get(host)!.push(m)
    }
  })

  const suppliers = Array.from(suppliersMap.entries()).map(([host, supplierMonitors]) => {
    const monitorsWithRisk = supplierMonitors.filter(m => m.latest_risk_score !== undefined && m.latest_risk_score !== null)
    
    const avgRisk = monitorsWithRisk.length > 0
      ? monitorsWithRisk.reduce((sum, m) => sum + m.latest_risk_score!, 0) / monitorsWithRisk.length
      : null

    const totalAlerts = supplierMonitors.reduce((sum, m) => sum + m.total_alerts, 0)
    
    return {
      host,
      monitors: supplierMonitors,
      avgRisk,
      totalAlerts
    }
  }).sort((a, b) => (b.avgRisk ?? 0) - (a.avgRisk ?? 0)) // Sort by risk descending

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-sm">Supplier Intelligence</h1>
        <p className="text-[15px] font-medium text-text-secondary mt-1 tracking-wide">
          Aggregated risk metrics organized by primary supplier domains.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {isLoading ? (
          <>
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="min-h-[200px]">
                <CardContent className="p-6 space-y-4">
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </>
        ) : suppliers.length === 0 ? (
          <div className="col-span-full text-center p-12 border border-dashed border-white/[0.05] rounded-2xl bg-white/[0.01]">
            <p className="text-text-tertiary font-medium">No suppliers discovered. Create a monitor first.</p>
          </div>
        ) : (
          suppliers.map((supplier) => (
            <Card key={supplier.host} className="flex flex-col group overflow-hidden border-white/[0.05] hover:border-primary/30 transition-colors">
              <CardHeader className="bg-surface-elevated/20 pb-4 border-b border-white/[0.02]">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Globe className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold">{supplier.host}</CardTitle>
                      <span className="text-xs text-text-tertiary tracking-wider uppercase font-medium mt-0.5 block">
                        {supplier.monitors.length} Active Monitor{supplier.monitors.length !== 1 && 's'}
                      </span>
                    </div>
                  </div>
                  
                  {supplier.avgRisk !== null ? (
                    <div className="text-right">
                      <div className={`text-xl font-bold ${supplier.avgRisk > 0.7 ? "text-danger" : supplier.avgRisk > 0.4 ? "text-warning" : "text-success"}`}>
                        {Math.round(supplier.avgRisk * 100)}
                      </div>
                      <div className="text-[10px] text-text-tertiary uppercase tracking-wider">Avg Risk</div>
                    </div>
                  ) : (
                    <div className="text-right">
                      <div className="text-xl font-bold text-text-tertiary">--</div>
                      <div className="text-[10px] text-text-tertiary uppercase tracking-wider">No Data</div>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-0 flex-1 flex flex-col">
                <div className="px-5 py-3 bg-white/[0.02] flex items-center justify-between text-xs font-medium border-b border-white/[0.02]">
                  <span className="text-text-secondary">Related Monitors</span>
                  {supplier.totalAlerts > 0 ? (
                    <span className="text-danger flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> {supplier.totalAlerts} Total Alerts</span>
                  ) : (
                    <span className="text-success flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Healthy</span>
                  )}
                </div>
                <div className="divide-y divide-white/[0.04] max-h-[200px] overflow-y-auto">
                  {supplier.monitors.map(m => (
                    <Link key={m.id} href={`/monitors/${m.id}`} className="block px-5 py-3 hover:bg-white/[0.02] transition-colors">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-sm font-semibold text-white group-hover:text-primary transition-colors">{m.name}</p>
                          <p className="text-[11px] text-text-tertiary mt-0.5 uppercase tracking-wider">{m.category.replace(/_/g, ' ')}</p>
                        </div>
                        {m.latest_risk_score !== undefined && m.latest_risk_score !== null && (
                          <div className={`text-xs font-bold px-2 py-0.5 rounded ${m.latest_risk_score > 0.7 ? "bg-danger/10 text-danger" : m.latest_risk_score > 0.4 ? "bg-warning/10 text-warning" : "bg-success/10 text-success"}`}>
                            {Math.round(m.latest_risk_score * 100)}
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
