"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import { Monitor } from "@/types/api"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import Link from "next/link"
import { useState } from "react"
import { Plus, Globe, Clock, BarChart2, AlertTriangle } from "lucide-react"
import { toast } from "sonner"

const categoryColors: Record<string, string> = {
  semiconductors: "text-[#818CF8]",
  distribution: "text-[#34D399]",
  raw_materials: "text-[#F59E0B]",
  passive_components: "text-[#60A5FA]",
  regulatory: "text-[#F43F5E]",
  news: "text-[#A78BFA]",
  general: "text-text-tertiary",
}

export default function MonitorsPage() {
  const queryClient = useQueryClient()
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({ name: "", supplier_url: "", category: "general", crawl_frequency_hours: 24 })
  const [creating, setCreating] = useState(false)

  const { data, isLoading } = useQuery<{ items: Monitor[]; total: number }>({
    queryKey: ["monitors"],
    queryFn: async () => {
      const { data } = await apiClient.get("/monitors/?limit=50")
      return data
    },
  })

  const monitors = data?.items ?? []

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setCreating(true)
    try {
      await apiClient.post("/monitors/", form)
      queryClient.invalidateQueries({ queryKey: ["monitors"] })
      setShowCreate(false)
      setForm({ name: "", supplier_url: "", category: "general", crawl_frequency_hours: 24 })
      toast.success("Monitor created successfully")
    } catch (err: any) {
      console.error(err)
      toast.error(err.response?.data?.detail || "Failed to create monitor")
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Supply Monitors</h1>
          <p className="text-text-secondary mt-1">Intelligence targets — supplier sites, commodity prices, regulatory portals.</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4 mr-2" /> Add Monitor
        </Button>
      </div>

      {/* Create Monitor Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-[#0d0d14] border border-white/10 rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold mb-6">Create Monitor</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-sm text-text-secondary mb-1 block">Monitor Name</label>
                <input
                  required
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="e.g. TSMC Advanced Packaging"
                />
              </div>
              <div>
                <label className="text-sm text-text-secondary mb-1 block">Supplier URL</label>
                <input
                  required
                  type="url"
                  value={form.supplier_url}
                  onChange={e => setForm(f => ({ ...f, supplier_url: e.target.value }))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="https://supplier.com/catalog"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-text-secondary mb-1 block">Category</label>
                  <select
                    value={form.category}
                    onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="general">General</option>
                    <option value="semiconductors">Semiconductors</option>
                    <option value="distribution">Distribution</option>
                    <option value="raw_materials">Raw Materials</option>
                    <option value="passive_components">Passive Components</option>
                    <option value="regulatory">Regulatory</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-text-secondary mb-1 block">Crawl every (hours)</label>
                  <input
                    type="number"
                    min={1}
                    max={720}
                    value={form.crawl_frequency_hours}
                    onChange={e => setForm(f => ({ ...f, crawl_frequency_hours: Number(e.target.value) }))}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="glass" className="flex-1" onClick={() => setShowCreate(false)}>Cancel</Button>
                <Button type="submit" className="flex-1" disabled={creating}>{creating ? "Creating..." : "Create Monitor"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Card className="shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Active Monitors ({data?.total ?? 0})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
          ) : monitors.length === 0 ? (
            <div className="p-16 text-center">
              <BarChart2 className="w-12 h-12 text-text-tertiary mx-auto mb-4 opacity-50" />
              <p className="text-text-secondary font-medium">No monitors yet</p>
              <p className="text-text-tertiary text-sm mt-1">Add your first supplier monitor to get started</p>
              <Button className="mt-6" onClick={() => setShowCreate(true)}><Plus className="w-4 h-4 mr-2" /> Add First Monitor</Button>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.04]">
              {monitors.map(m => (
                <div key={m.id} className="p-5 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                  <div className="flex items-start gap-4">
                    <div className="p-2.5 rounded-xl bg-primary/10 mt-0.5">
                      <Globe className={`w-4 h-4 ${categoryColors[m.category] ?? "text-primary"}`} />
                    </div>
                    <div>
                      <Link href={`/monitors/${m.id}`} className="font-bold text-white hover:text-primary transition-colors text-[15px] group-hover:text-primary">
                        {m.name}
                      </Link>
                      <div className="text-text-tertiary mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[12px] font-medium">
                        <span className="uppercase tracking-wider">{m.category.replace(/_/g, " ")}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Every {m.crawl_frequency_hours}h</span>
                        {m.total_crawls > 0 && <><span>•</span><span>{m.total_crawls} crawls</span></>}
                        {m.total_alerts > 0 && (
                          <><span>•</span><span className="text-warning flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{m.total_alerts} alerts</span></>
                        )}
                      </div>
                      <div className="mt-1.5 text-[11px] text-text-tertiary truncate max-w-md">
                        {m.supplier_url}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 ml-4 flex-shrink-0">
                    {m.latest_risk_score !== undefined && m.latest_risk_score !== null && (
                      <div className="text-right">
                        <div className={`text-lg font-bold ${m.latest_risk_score > 0.7 ? "text-danger" : m.latest_risk_score > 0.4 ? "text-warning" : "text-success"}`}>
                          {Math.round(m.latest_risk_score * 100)}
                        </div>
                        <div className="text-[10px] text-text-tertiary uppercase tracking-wider">risk</div>
                      </div>
                    )}
                    <Badge variant={m.is_active ? "success" : "default"}>{m.is_active ? "Active" : "Paused"}</Badge>
                    <Link href={`/monitors/${m.id}`}>
                      <Button variant="outline" size="sm">Details →</Button>
                    </Link>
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
