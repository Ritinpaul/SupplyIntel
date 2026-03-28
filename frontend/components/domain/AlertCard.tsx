"use client"

import { Alert } from "@/types/api"
import { Card, CardContent } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import { formatDistanceToNow } from "date-fns"
import { AlertCircle, AlertTriangle, Info, ExternalLink, Check } from "lucide-react"
import { toast } from "sonner"

const severityVariant = (s: string) => {
  if (s === "critical") return "danger"
  if (s === "high") return "warning"
  return "default"
}

export function AlertCard({ alert }: { alert: Alert }) {
  const queryClient = useQueryClient()
  const isCritical = alert.severity === "critical"
  const isHigh = alert.severity === "high"

  const ackMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/alerts/${alert._id}/acknowledge`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts-all"] })
      queryClient.invalidateQueries({ queryKey: ["alerts-recent"] })
      toast.success("Alert acknowledged")
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || "Failed to acknowledge alert")
    }
  })

  return (
    <Card className={`mb-5 transition-all duration-300 group hover:shadow-[0_8px_32px_rgba(0,0,0,0.6)] ${isCritical ? "ring-danger/40 ring-1 shadow-[0_4px_24px_rgba(244,63,94,0.15)] bg-gradient-to-br from-danger/[0.05] to-transparent" : ""}`}>
      <CardContent className="p-6 flex flex-col gap-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-xl backdrop-blur-md ${isCritical ? "bg-danger/20 text-[#FDA4AF] shadow-[0_0_15px_rgba(244,63,94,0.4)]" : isHigh ? "bg-warning/20 text-warning" : "bg-primary/20 text-[#93C5FD] shadow-[0_0_15px_rgba(59,130,246,0.3)]"}`}>
              {isCritical && <AlertCircle className="w-5 h-5" />}
              {isHigh && !isCritical && <AlertTriangle className="w-5 h-5" />}
              {!isCritical && !isHigh && <Info className="w-5 h-5" />}
            </div>
            <div>
              <h4 className="font-semibold text-text-primary text-base tracking-tight group-hover:text-white transition-colors">
                {alert.title}
              </h4>
              <span className="text-[11px] font-medium tracking-wide uppercase text-text-tertiary mt-0.5 block">
                Detected {formatDistanceToNow(new Date(alert.created_at), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-text-secondary leading-relaxed pl-14">
          {alert.detail}
        </p>

        <div className="flex items-center justify-between mt-3 pl-14">
          <div className="flex gap-3 items-center">
            <Badge variant={severityVariant(alert.severity)}>
              {alert.severity.toUpperCase()} — Risk: {Math.round(alert.risk_score * 100)}%
            </Badge>
            {alert.source_urls?.length > 0 && (
              <a href={alert.source_urls[0]} target="_blank" rel="noreferrer" className="flex items-center text-xs font-medium text-primary hover:text-white transition-colors">
                <ExternalLink className="w-3 h-3 mr-1.5 opacity-70" />
                Source Details
              </a>
            )}
          </div>
          <div className="flex gap-3">
            {!alert.acknowledged && (
              <Button
                variant="glass"
                size="sm"
                onClick={() => ackMutation.mutate()}
                disabled={ackMutation.isPending}
              >
                <Check className="w-3 h-3 mr-1.5" />
                {ackMutation.isPending ? "Marking..." : "Acknowledge"}
              </Button>
            )}
            <Button variant={isCritical ? "danger" : "default"} size="sm">Take Action</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
