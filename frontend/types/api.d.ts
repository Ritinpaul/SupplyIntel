/**
 * API types matching the actual FastAPI backend models (api_models.py, schemas.py)
 */

export type AlertSeverity = "low" | "medium" | "high" | "critical";
export type ExecutionStatus = "pending_approval" | "approved" | "executing" | "completed" | "failed" | "rejected";
export type MonitorCategory =
  | "general"
  | "semiconductors"
  | "distribution"
  | "raw_materials"
  | "passive_components"
  | "regulatory"
  | "news";

export interface Monitor {
  id: string;                    // backend returns 'id' (not '_id')
  name: string;
  supplier_url: string;          // was: target_urls[]
  category: MonitorCategory;     // was: type
  part_number?: string;
  description?: string;
  crawl_frequency_hours: number; // was: schedule_minutes
  alert_threshold_score: number; // was: goal_template
  alert_email?: string;
  alert_webhook_url?: string;
  tags: string[];
  is_active: boolean;
  latest_risk_score?: number;
  last_crawled_at?: string;
  total_crawls: number;
  total_alerts: number;
  created_at: string;
  updated_at: string;
}

export interface Alert {
  _id: string;
  monitor_id: string;
  severity: AlertSeverity;     // lowercase: "low"|"medium"|"high"|"critical"
  type: string;
  title: string;
  detail: string;
  risk_score: number;
  source_urls: string[];
  acknowledged: boolean;       // backend uses 'acknowledged', NOT 'is_read'
  acknowledged_at?: string;
  created_at: string;
}

export interface Execution {
  _id: string;
  alert_id: string;
  type: "rfq" | "purchase_order" | "order_status_check";
  target_url: string;
  goal: string;
  spend_usd?: number;
  status: ExecutionStatus;
  approved_by?: string;
  approved_at?: string;
  rejected_by?: string;
  rejection_reason?: string;
  agentops_session_id?: string;
  created_at: string;
  completed_at?: string;
  result?: {
    success: boolean;
    confirmation_id?: string;
    [key: string]: any;
  };
  error?: string;
}

export interface PriceDataPoint {
  price_usd: number;
  currency: string;
  sku: string;
  supplier_name: string;
  lead_time_days: number;
  in_stock: boolean;
  last_updated: string;
  source_url: string;
  crawled_at: string;
}

export interface DashboardMetrics {
  total_monitors: number;
  active_alerts: number;
  critical_alerts: number;
  pending_executions: number;
  avg_risk_score: number;
}

export interface RiskScore {
  monitor_id: string;
  score: number;
  factors: string[];
  computed_at: string;
}

export interface CrawlRecord {
  _id: string;
  monitor_id: string;
  status: "running" | "completed" | "failed";
  triggered_by: string;
  started_at: string;
  completed_at?: string;
  duration_ms?: number;
  extracted?: Record<string, any>;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  total: number;
  skip?: number;
  limit?: number;
  page?: number;
  page_size?: number;
  has_next?: boolean;
  items: T[];
}
