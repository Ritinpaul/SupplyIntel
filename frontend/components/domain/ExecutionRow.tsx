"use client"

import { Execution } from "@/types/api"
import { Badge } from "@/components/ui/Badge"
import { Button } from "@/components/ui/Button"
import { formatDistanceToNow } from "date-fns"
import { formatCurrency } from "@/lib/utils"
import { Briefcase, ArrowRight, CheckCircle2, XCircle } from "lucide-react"

function safeHostname(url: string) {
  try {
    return new URL(url).hostname
  } catch {
    return url || "Unknown target"
  }
}

export function ExecutionRow({ execution, onApprove, onReject }: { 
  execution: Execution
  onApprove: (id: string) => void
  onReject?: (id: string) => void
}) {
  const isPending = execution.status === "pending_approval"
  const isCompleted = execution.status === "completed"
  const isExecuting = execution.status === "executing"
  const isFailed = execution.status === "failed"
  const isRejected = execution.status === "rejected"

  return (
    <div className="flex items-center justify-between p-5 border-b border-white/5 hover:bg-white/[0.02] transition-colors">
      <div className="flex items-center gap-4 flex-1">
        <div className={`p-2 rounded-lg flex-shrink-0 ${isPending ? "bg-warning/10 text-warning" : isCompleted ? "bg-success/10 text-success" : isFailed || isRejected ? "bg-danger/10 text-danger" : "bg-primary/10 text-primary"}`}>
          {isPending && <Briefcase className="w-5 h-5" />}
          {isCompleted && <CheckCircle2 className="w-5 h-5" />}
          {isExecuting && <ArrowRight className="w-5 h-5 animate-pulse" />}
          {(isFailed || isRejected) && <XCircle className="w-5 h-5" />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="font-semibold text-text-primary uppercase tracking-wide text-sm">
              {execution.type === "rfq" ? "Request for Quote" : execution.type === "purchase_order" ? "Purchase Order" : "Order Status Check"}
            </h4>
            <Badge variant={isPending ? "warning" : isCompleted ? "success" : isFailed || isRejected ? "danger" : "default"}>
              {execution.status.replace(/_/g, " ")}
            </Badge>
          </div>
          <p className="text-sm text-text-secondary line-clamp-1 mt-1">{execution.goal}</p>
          <div className="flex items-center gap-4 mt-2 text-xs text-text-tertiary flex-wrap">
            <span>Target: <span className="text-text-secondary">{safeHostname(execution.target_url)}</span></span>
            <span>Created {formatDistanceToNow(new Date(execution.created_at), { addSuffix: true })}</span>
            {execution.spend_usd && <span className="text-primary font-medium">{formatCurrency(execution.spend_usd)}</span>}
          </div>
          {isRejected && execution.rejection_reason && (
            <p className="text-xs text-danger/80 mt-1">Rejected: {execution.rejection_reason}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 pl-4 flex-shrink-0">
        {isPending && (
          <>
            <Button variant="ghost" size="sm" className="text-text-secondary hover:text-danger" onClick={() => onReject?.(execution._id)}>
              Reject
            </Button>
            <Button variant="default" size="sm" onClick={() => onApprove(execution._id)}>
              Approve
            </Button>
          </>
        )}
        {isExecuting && (
          <Button variant="outline" size="sm" disabled>Executing via Agent...</Button>
        )}
        {isCompleted && (
          <Button variant="outline" size="sm" className="text-success border-success/30">View Result</Button>
        )}
      </div>
    </div>
  )
}
