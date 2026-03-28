"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import { Monitor } from "@/types/api"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { PriceTrendChart } from "@/components/charts/PriceTrendChart"
import { RiskDistributionChart } from "@/components/charts/RiskDistributionChart"
import { useParams } from "next/navigation"
import { useState } from "react"
import { Globe, Clock, AlertTriangle, Zap, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"

export default function MonitorDetailPage() {
  const params = useParams()
  const id = params.id as string
  const queryClient = useQueryClient()
  const [crawlResult, setCrawlResult] = useState<any>(null)

  const { data: monitor, isLoading } = useQuery<Monitor>({
    queryKey: ["monitor", id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/monitors/${id}`)
      return data
    },
  })

  const { data: crawlHistory, isLoading: loadingCrawls } = useQuery({
    queryKey: ["crawls", id],
    queryFn: async () => {
      const { data } = await apiClient.get(`/crawls/?monitor_id=${id}&limit=10`)
      return data.items ?? []
    },
    enabled: !!id,
  })

  const crawlMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.post(`/monitors/${id}/crawl`)
      return data
    },
    onSuccess: (data) => {
      setCrawlResult(data)
      queryClient.invalidateQueries({ queryKey: ["monitor", id] })
      queryClient.invalidateQueries({ queryKey: ["crawls", id] })
      toast.success("Crawl initiated successfully")
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || "Failed to trigger crawl")
      setCrawlResult({ error_message: error.response?.data?.detail || "Failed to trigger crawl" })
    }
  })

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-12 w-1/3" />
        <div className="grid grid-cols-3 gap-6">
          <Skeleton className="col-span-2 h-[400px] w-full" />
          <Skeleton className="h-[400px] w-full" />
        </div>
      </div>
    )
  }

  if (!monitor) {
    return (
      <div className="p-12 text-center">
        <p className="text-text-secondary">Monitor not found.</p>
        <Link href="/monitors"><Button variant="outline" className="mt-4">← Back to Monitors</Button></Link>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex justify-between items-start">
        <div>
          <Link href="/monitors" className="text-text-tertiary hover:text-white text-sm flex items-center gap-1 mb-3 transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" /> All Monitors
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold tracking-tight">{monitor.name}</h1>
            <Badge variant={monitor.is_active ? "success" : "default"}>{monitor.is_active ? "Active" : "Paused"}</Badge>
          </div>
          <p className="text-text-secondary flex items-center gap-4">
            <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> {monitor.supplier_url}</span>
            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Every {monitor.crawl_frequency_hours}h</span>
            {monitor.total_alerts > 0 && (
              <span className="flex items-center gap-1.5 text-warning"><AlertTriangle className="w-3.5 h-3.5" /> {monitor.total_alerts} alerts</span>
            )}
          </p>
        </div>
        <Button
          onClick={() => crawlMutation.mutate()}
          disabled={crawlMutation.isPending}
          variant="default"
        >
          <Zap className="w-4 h-4 mr-2" />
          {crawlMutation.isPending ? "Crawling..." : "Trigger Crawl"}
        </Button>
      </div>

      {/* Crawl result banner */}
      {crawlResult && (
        <div className="p-4 rounded-xl border border-success/30 bg-success/5 text-sm flex items-center justify-between">
          <div className="text-success font-medium">
            ✓ Crawl complete — Risk: <strong>{crawlResult.risk_level}</strong> ({crawlResult.risk_score}/100) · {crawlResult.alerts_dispatched} alert(s) dispatched
          </div>
          <button onClick={() => setCrawlResult(null)} className="text-text-tertiary hover:text-white text-xs">Dismiss</button>
        </div>
      )}
      {crawlMutation.isError && (
        <div className="p-4 rounded-xl border border-danger/30 bg-danger/5 text-sm text-danger">
          Crawl failed — backend may require a real TinyFish API key configured in .env
        </div>
      )}

      {/* Meta cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Category", value: monitor.category.replace(/_/g, " ") },
          { label: "Total Crawls", value: monitor.total_crawls },
          { label: "Total Alerts", value: monitor.total_alerts },
          { label: "Risk Score", value: monitor.latest_risk_score !== undefined && monitor.latest_risk_score !== null ? `${Math.round(monitor.latest_risk_score * 100)}/100` : "N/A" },
        ].map(stat => (
          <Card key={stat.label} className="p-4">
            <div className="text-[11px] text-text-tertiary uppercase tracking-widest mb-1">{stat.label}</div>
            <div className="text-2xl font-bold text-white capitalize">{stat.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="col-span-2 shadow-2xl">
          <CardHeader>
            <CardTitle>Price Trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] pt-4">
            <PriceTrendChart />
          </CardContent>
        </Card>

        <Card className="shadow-2xl flex flex-col">
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center flex-1 py-4">
            <RiskDistributionChart />
            {monitor.tags.length > 0 && (
              <div className="mt-6 self-start w-full border-t border-white/10 pt-4">
                <div className="text-xs font-semibold text-text-tertiary mb-2 uppercase tracking-widest">Tags</div>
                <div className="flex flex-wrap gap-2">
                  {monitor.tags.map(tag => (
                    <span key={tag} className="text-xs px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-text-secondary">{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Crawl History */}
      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle>Recent Crawls</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {loadingCrawls ? (
            <div className="p-6 space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : !crawlHistory || crawlHistory.length === 0 ? (
            <div className="p-12 text-center text-text-tertiary text-sm">
              No crawl history yet. Click &quot;Trigger Crawl&quot; to start.
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {crawlHistory.map((c: any) => (
                <div key={c._id} className="flex items-center justify-between px-5 py-3">
                  <div className="text-sm text-text-secondary">{formatDistanceToNow(new Date(c.started_at ?? c.created_at), { addSuffix: true })}</div>
                  <div className="flex items-center gap-3">
                    {c.duration_ms && <span className="text-xs text-text-tertiary">{(c.duration_ms / 1000).toFixed(1)}s</span>}
                    <Badge variant={c.status === "completed" ? "success" : c.status === "failed" ? "danger" : "warning"}>{c.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
