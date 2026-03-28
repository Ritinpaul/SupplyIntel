import { AxiosInstance } from "axios";
import MockAdapter from "axios-mock-adapter";
import { Alert, Execution, Monitor, DashboardMetrics } from "@/types/api";

export const setupMocks = (apiClient: AxiosInstance) => {
  const mock = new MockAdapter(apiClient, { delayResponse: 800 });

  // Mock /health
  mock.onGet("/health").reply(200, {
    status: "ok",
    tinyfish_configured: true,
    mongodb_connected: true,
  });
  mock.onGet("/health/ready").reply(200, { status: "ready" });

  // Mock dashboard summary
  const dashboardMetrics: DashboardMetrics = {
    totalMonitors: 14,
    activeAlerts: 9,
    criticalAlerts: 2,
    pendingExecutions: 3,
    avgRiskScore: 0.42,
  };
  mock.onGet("/intelligence/dashboard-summary").reply(200, dashboardMetrics);

  // Mock monitors list — matches real MonitorResponse shape
  const mockMonitors: Monitor[] = [
    {
      id: "m_1",
      name: "TSMC — Advanced Packaging Status",
      supplier_url: "https://ir.tsmc.com/english/annualReports.htm",
      category: "semiconductors",
      part_number: "N3P",
      description: "Monitor TSMC investor relations for supply signals.",
      crawl_frequency_hours: 48,
      alert_threshold_score: 65,
      tags: ["foundry", "advanced-packaging", "EUV"],
      is_active: true,
      latest_risk_score: 0.72,
      last_crawled_at: new Date(Date.now() - 3600000).toISOString(),
      total_crawls: 12,
      total_alerts: 3,
      created_at: new Date(Date.now() - 7 * 86400000).toISOString(),
      updated_at: new Date(Date.now() - 3600000).toISOString(),
    },
    {
      id: "m_2",
      name: "Mouser Electronics — Component Availability",
      supplier_url: "https://www.mouser.com/c/semiconductors/",
      category: "distribution",
      description: "Mouser semiconductor category for stock and lead-time signals.",
      crawl_frequency_hours: 12,
      alert_threshold_score: 55,
      tags: ["distributor", "stock", "lead-time"],
      is_active: true,
      latest_risk_score: 0.38,
      last_crawled_at: new Date(Date.now() - 7200000).toISOString(),
      total_crawls: 28,
      total_alerts: 1,
      created_at: new Date(Date.now() - 14 * 86400000).toISOString(),
      updated_at: new Date(Date.now() - 7200000).toISOString(),
    },
  ];
  mock.onGet(/\/monitors\/?(\?.*)?$/).reply(200, { total: mockMonitors.length, skip: 0, limit: 50, items: mockMonitors });
  mock.onGet(/\/monitors\/\w+$/).reply((_config) => [200, mockMonitors[0]]);
  mock.onPost("/monitors/").reply(201, { ...mockMonitors[0], id: "m_new", name: "New Monitor" });

  // Mock alerts — uses lowercase severity and acknowledged
  const mockAlerts: Alert[] = [
    {
      _id: "alert_1",
      monitor_id: "m_1",
      severity: "critical",           // lowercase
      type: "price_spike_critical",
      title: "Samsung 5nm NAND — price spike 28% above baseline",
      detail: "Current price: $14.50 | Risk factors: price_spike +28%, lead_time_warning +5d | Based on 80 historical data points",
      risk_score: 0.92,
      source_urls: ["https://www.samsung.com/semiconductor"],
      acknowledged: false,             // not is_read
      created_at: new Date().toISOString(),
    },
    {
      _id: "alert_2",
      monitor_id: "m_2",
      severity: "high",               // lowercase
      type: "lead_time_warning",
      title: "Murata MLCC Component — lead time extended 8 days",
      detail: "Current lead time: 42 days | Risk factors: lead_time_warning +8d, out_of_stock risk | 42 historical data points analyzed",
      risk_score: 0.68,
      source_urls: ["https://murata.com/catalog/capacitors"],
      acknowledged: false,
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
  ];
  mock.onGet(/\/alerts\/?(\?.*)?$/).reply(200, { total: mockAlerts.length, skip: 0, limit: 20, items: mockAlerts });
  mock.onPost(/\/alerts\/.*\/acknowledge/).reply(200, { ...mockAlerts[0], acknowledged: true });
  mock.onGet("/alerts/stats/summary").reply(200, { low: 2, medium: 3, high: 2, critical: 2, total: 9, unacknowledged: 7 });

  // Mock executions
  const mockExecutions: Execution[] = [
    {
      _id: "exec_1",
      alert_id: "alert_1",
      type: "rfq",
      target_url: "https://supplier-portal.com/rfq/request",
      goal: "Navigate to the RFQ form. Fill SKU: K9F2G08U0C, Qty: 5000, delivery next week. Submit and extract confirmation ID.",
      spend_usd: 72500,
      status: "pending_approval",
      created_at: new Date(Date.now() - 1200000).toISOString(),
    },
    {
      _id: "exec_2",
      alert_id: "alert_2",
      type: "purchase_order",
      target_url: "https://taiyo-yuden.com/portal/order",
      goal: "Login with session cookies, navigate to fast-track ordering, add TY-0982-A (Qty 20k), checkout with default corp card.",
      spend_usd: 12000,
      status: "executing",
      created_at: new Date(Date.now() - 2400000).toISOString(),
      approved_by: "user_cx12",
      approved_at: new Date(Date.now() - 10000).toISOString(),
    }
  ];
  mock.onGet(/\/executions\/?(\?.*)?$/).reply(200, { total: mockExecutions.length, skip: 0, limit: 20, items: mockExecutions });
  mock.onPost(/\/executions\/.*\/approve/).reply(200, { status: "executing", result: null });
  mock.onPost(/\/executions\/.*\/reject/).reply(200, { status: "rejected" });

  // Mock crawls
  mock.onGet(/\/crawls\/?(\?.*)?$/).reply(200, { total: 3, skip: 0, limit: 10, items: [] });
  mock.onPost(/\/monitors\/.*\/crawl/).reply(200, {
    crawl_id: "crawl_new",
    status: "completed",
    risk_score: 45,
    risk_level: "medium",
    alerts_dispatched: 0,
  });
};
