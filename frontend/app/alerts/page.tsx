"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import { Alert, AlertSeverity } from "@/types/api"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { AlertCard } from "@/components/domain/AlertCard"

const SEVERITIES: { value: AlertSeverity, label: string, color: string }[] = [
  { value: "critical", label: "Critical", color: "text-danger" },
  { value: "high", label: "High", color: "text-warning" },
  { value: "medium", label: "Medium", color: "text-primary" },
  { value: "low", label: "Low", color: "text-text-secondary" },
]

export default function AlertsPage() {
  const [selectedSeverities, setSelectedSeverities] = useState<AlertSeverity[]>(["critical", "high", "medium", "low"])

  const { data: alerts, isLoading } = useQuery<Alert[]>({
    queryKey: ["alerts-all", selectedSeverities],
    queryFn: async () => {
      // Build query string like ?severity=critical&severity=high
      const params = new URLSearchParams()
      selectedSeverities.forEach(s => params.append("severity", s))
      
      const { data } = await apiClient.get(`/alerts/?${params.toString()}`)
      // Backend returns paginated shape: { total, items } or directly items
      return Array.isArray(data) ? data : (data.items ?? [])
    }
  })

  const handleToggle = (severity: AlertSeverity) => {
    setSelectedSeverities(prev => 
      prev.includes(severity) 
        ? prev.filter(s => s !== severity)
        : [...prev, severity]
    )
  }

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-sm">Alerts Center</h1>
        <p className="text-[15px] font-medium text-text-secondary mt-1 tracking-wide">Triage anomalies detected by TinyFish agents.</p>
      </div>

      <div className="flex gap-6">
        <div className="flex-1 max-w-3xl">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-32 w-full bg-white/[0.02] border border-white/[0.05]" />
              <Skeleton className="h-32 w-full bg-white/[0.02] border border-white/[0.05]" />
              <Skeleton className="h-32 w-full bg-white/[0.02] border border-white/[0.05]" />
            </div>
          ) : (
            <div className="space-y-4">
               {alerts?.map(alert => (
                 <AlertCard key={alert._id} alert={alert} />
               ))}
               {alerts?.length === 0 && (
                 <div className="text-center p-12 border border-dashed border-white/[0.05] rounded-2xl bg-white/[0.01]">
                   <p className="text-text-tertiary font-medium">No alerts match the current filter.</p>
                 </div>
               )}
            </div>
          )}
        </div>

        <div className="w-80 hidden xl:block">
          <Card className="sticky top-24 bg-surface-elevated/50 backdrop-blur-xl border-white/[0.05]">
            <CardHeader className="pb-3 border-b border-white/[0.05]">
              <CardTitle className="text-sm tracking-wider uppercase text-text-tertiary">Filter Severity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-4">
              {SEVERITIES.map(sev => (
                <label key={sev.value} className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input 
                      type="checkbox" 
                      checked={selectedSeverities.includes(sev.value)}
                      onChange={() => handleToggle(sev.value)}
                      className="peer sr-only" 
                    />
                    <div className="w-4 h-4 rounded border border-white/20 peer-checked:bg-white/10 peer-checked:border-white/40 flex items-center justify-center transition-all">
                      {selectedSeverities.includes(sev.value) && (
                        <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className={`text-sm font-semibold transition-colors group-hover:text-white ${selectedSeverities.includes(sev.value) ? sev.color : "text-text-tertiary/60"}`}>
                    {sev.label}
                  </span>
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
