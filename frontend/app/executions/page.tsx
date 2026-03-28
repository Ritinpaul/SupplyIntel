"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api/client"
import { Execution } from "@/types/api"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { Skeleton } from "@/components/ui/Skeleton"
import { ExecutionRow } from "@/components/domain/ExecutionRow"
import { toast } from "sonner"

export default function ExecutionsPage() {
  const queryClient = useQueryClient()

  const { data: executions, isLoading } = useQuery<Execution[]>({
    queryKey: ["executions-all"],
    queryFn: async () => {
      const { data } = await apiClient.get("/executions")
      return Array.isArray(data) ? data : (data.items ?? [])
    }
  })

  const approveMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.post(`/executions/${id}/approve`, { approved_by: "current_user" })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["executions-all"] })
      toast.success("Execution approved successfully. Task sent to agent.")
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.detail || "Failed to approve execution")
    }
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Execution Workflow</h1>
          <p className="text-text-secondary mt-1">Approve or reject autonomous agent actions.</p>
        </div>
      </div>

      <Card className="shadow-2xl">
        <CardHeader>
          <CardTitle>Pending & Recent Actions</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {executions?.map(exec => (
                <ExecutionRow 
                  key={exec._id} 
                  execution={exec} 
                  onApprove={(id) => approveMutation.mutate(id)} 
                />
              ))}
              {executions?.length === 0 && (
                <div className="p-12 text-center text-text-tertiary">
                  No execution workflows pending.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
