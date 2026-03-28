"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { ArrowRight, Shield, Zap, Brain, ChevronRight, CheckCircle, Globe, AlertTriangle, TrendingUp, Activity } from "lucide-react"

const stats = [
  { value: "100+", label: "Supplier Sources" },
  { value: "<5min", label: "Alert Latency" },
  { value: "99.9%", label: "Uptime SLA" },
  { value: "$2.5M+", label: "Procurement Automated" },
]

const features = [
  {
    icon: Globe,
    color: "from-[#6366F1] to-[#8B5CF6]",
    glow: "rgba(99,102,241,0.3)",
    title: "Autonomous Monitoring",
    description: "TinyFish browser agents crawl your supplier network 24/7 — prices, lead times, stock levels, regulatory changes — all extracted automatically.",
    bullets: ["Multi-URL per supplier", "Custom crawl schedules", "Screenshot capture"],
  },
  {
    icon: Brain,
    color: "from-[#8B5CF6] to-[#EC4899]",
    glow: "rgba(139,92,246,0.3)",
    title: "Gemini AI Risk Analysis",
    description: "Every crawl is analyzed by Gemini 2.5 Flash. It detects price spikes, lead time extensions, out-of-stock signals, and geopolitical risk patterns.",
    bullets: ["Predictive risk scoring", "Anomaly detection", "Trend forecasting"],
  },
  {
    icon: Zap,
    color: "from-[#10B981] to-[#059669]",
    glow: "rgba(16,185,129,0.3)",
    title: "Execution Engine",
    description: "When risk is detected, agents draft RFQ submissions and purchase orders. You review and approve with one click — the agent handles the rest.",
    bullets: ["RFQ automation", "PO submission", "Human-in-the-loop approval"],
  },
]

const steps = [
  { n: "01", title: "Define Suppliers", desc: "Add supplier URLs and set crawl frequency" },
  { n: "02", title: "Agents Crawl", desc: "TinyFish navigates sites, extracts live data" },
  { n: "03", title: "AI Analyzes", desc: "Gemini scores risk and detects anomalies" },
  { n: "04", title: "You Approve", desc: "Review alerts and approve procurement actions" },
]

const TICKER_ALERTS = [
  "🔴 CRITICAL: Samsung 5nm NAND — price spike +28%",
  "🟡 WARNING: Murata MLCC lead time extended 8 days",
  "🟢 INFO: LME Copper spot price stabilizing (-0.3%)",
  "🔴 CRITICAL: Mouser Electronics — out of stock signal detected",
  "🟡 WARNING: TSMC advanced packaging capacity alert",
]

export default function LandingPage() {
  const [tickerIndex, setTickerIndex] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTickerIndex(i => (i + 1) % TICKER_ALERTS.length), 3500)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen bg-[#06060A] text-white overflow-x-hidden">

      {/* ─── Ambient Orbs ────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div style={{
          position: "absolute", top: "-20%", left: "60%",
          width: "600px", height: "600px",
          background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
          borderRadius: "50%"
        }} />
        <div style={{
          position: "absolute", top: "40%", left: "-10%",
          width: "500px", height: "500px",
          background: "radial-gradient(circle, rgba(16,185,129,0.08) 0%, transparent 70%)",
          borderRadius: "50%"
        }} />
        <div style={{
          position: "absolute", bottom: "10%", right: "10%",
          width: "400px", height: "400px",
          background: "radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)",
          borderRadius: "50%"
        }} />
      </div>

      {/* ─── Navigation ──────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.04]"
        style={{ background: "rgba(6,6,10,0.8)", backdropFilter: "blur(20px)" }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-[9px] bg-gradient-to-br from-[#8B5CF6] to-[#4C1D95] flex items-center justify-center text-white font-bold text-sm shadow-[0_0_16px_rgba(139,92,246,0.5)]">
              S
            </div>
            <span className="font-semibold text-[17px] tracking-tight text-white">SupplyIntel</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {["Features", "How It Works", "Pricing"].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`} 
                className="text-[13px] font-medium text-white/60 hover:text-white transition-colors">
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-[13px] font-medium text-white/70 hover:text-white transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link href="/signup"
              className="text-[13px] font-semibold px-5 py-2.5 rounded-xl text-white transition-all duration-300"
              style={{ background: "linear-gradient(135deg, #8B5CF6, #5B21B6)", boxShadow: "0 4px 16px rgba(139,92,246,0.35)" }}>
              Get Started →
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Live Alert Ticker ───────────────────────────── */}
      <div className="fixed top-16 left-0 right-0 z-40 bg-black/40 border-b border-white/[0.03] backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center gap-3">
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#F43F5E] animate-pulse inline-block shadow-[0_0_6px_rgba(244,63,94,0.8)]" />
            <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Live Intel</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <p key={tickerIndex} className="text-[12px] text-white/60 truncate animate-fade">
            {TICKER_ALERTS[tickerIndex]}
          </p>
        </div>
      </div>

      {/* ─── Hero Section ────────────────────────────────── */}
      <section className="pt-44 pb-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            {/* Announcement badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/[0.08] bg-white/[0.03] text-[12px] font-medium text-white/60 mb-8"
              style={{ backdropFilter: "blur(10px)" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              Powered by TinyFish Web Agent API + Gemini 2.5 Flash
              <ChevronRight className="w-3.5 h-3.5 text-white/30" />
            </div>

            {/* Hero headline */}
            <h1 className="text-6xl md:text-7xl font-black tracking-tight leading-[1.05] mb-6">
              Stop{" "}
              <span style={{
                background: "linear-gradient(135deg, #F43F5E 0%, #EC4899 50%, #8B5CF6 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent"
              }}>Firefighting</span>
              <br />
              Supply Chain Risk
            </h1>

            <p className="text-lg text-white/55 max-w-2xl mx-auto leading-relaxed mb-10">
              SupplyIntel deploys AI agents that autonomously monitor your supplier network,
              detect disruptions in real-time, and execute procurement actions —
              <span className="text-white/80 font-medium"> before they ever reach your production line.</span>
            </p>

            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link href="/signup"
                className="flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-[15px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5"
                style={{ background: "linear-gradient(135deg, #8B5CF6, #5B21B6)", boxShadow: "0 8px 32px rgba(139,92,246,0.45)" }}>
                Start Monitoring Free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/dashboard"
                className="flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-[15px] font-semibold text-white/80 hover:text-white transition-all duration-300 border border-white/10 hover:border-white/20 hover:bg-white/5">
                View Live Dashboard
              </Link>
            </div>
          </div>

          {/* Dashboard mockup */}
          <div className="relative mx-auto max-w-5xl">
            {/* Glow underneath */}
            <div className="absolute inset-0 -bottom-8 rounded-3xl"
              style={{ background: "radial-gradient(ellipse at 50% 100%, rgba(139,92,246,0.2) 0%, transparent 70%)" }} />

            <div className="relative rounded-2xl border border-white/[0.08] overflow-hidden"
              style={{
                background: "rgba(255,255,255,0.02)",
                backdropFilter: "blur(20px)",
                boxShadow: "0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)"
              }}>
              {/* Fake browser chrome */}
              <div className="flex items-center gap-2 px-5 py-3 border-b border-white/[0.05]"
                style={{ background: "rgba(255,255,255,0.02)" }}>
                <div className="w-3 h-3 rounded-full bg-[#F43F5E]/70" />
                <div className="w-3 h-3 rounded-full bg-[#F59E0B]/70" />
                <div className="w-3 h-3 rounded-full bg-[#10B981]/70" />
                <div className="ml-4 flex-1 bg-white/[0.04] rounded-lg px-3 py-1 text-[11px] text-white/25">
                  localhost:3000/dashboard
                </div>
              </div>

              {/* Dashboard content simulation */}
              <div className="p-6">
                {/* Stat row */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                  {[
                    { label: "Total Monitors", val: "14", color: "#8B5CF6", icon: Globe },
                    { label: "Active Alerts", val: "9", color: "#F43F5E", icon: AlertTriangle },
                    { label: "Pending Actions", val: "3", color: "#F59E0B", icon: Activity },
                    { label: "Avg Risk Score", val: "42", color: "#10B981", icon: Shield },
                  ].map(s => (
                    <div key={s.label} className="p-4 rounded-xl border border-white/[0.06]"
                      style={{ background: "rgba(255,255,255,0.02)" }}>
                      <div className="text-[10px] text-white/40 uppercase tracking-widest mb-2">{s.label}</div>
                      <div className="text-2xl font-bold" style={{ color: s.color }}>{s.val}</div>
                    </div>
                  ))}
                </div>
                {/* Fake chart bars */}
                <div className="p-4 rounded-xl border border-white/[0.06] mb-4" style={{ background: "rgba(255,255,255,0.02)" }}>
                  <div className="text-[11px] text-white/40 mb-3">Risk Score Trend — Last 7 Days</div>
                  <div className="flex items-end gap-2 h-20">
                    {[40, 55, 42, 68, 35, 82, 47].map((h, i) => (
                      <div key={i} className="flex-1 rounded-t-sm transition-all"
                        style={{ height: `${h}%`, background: h > 70 ? "rgba(244,63,94,0.6)" : h > 50 ? "rgba(245,158,11,0.5)" : "rgba(139,92,246,0.4)" }} />
                    ))}
                  </div>
                </div>
                {/* Fake alert rows */}
                {[
                  { sev: "CRITICAL", title: "Samsung 5nm NAND — price spike +28%", color: "#F43F5E" },
                  { sev: "WARNING", title: "Murata MLCC lead time extended 8 days", color: "#F59E0B" },
                ].map(a => (
                  <div key={a.title} className="flex items-center gap-3 p-3 rounded-xl border border-white/[0.05] mb-2"
                    style={{ background: "rgba(255,255,255,0.015)" }}>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-md border" style={{ color: a.color, borderColor: `${a.color}40`, background: `${a.color}15` }}>{a.sev}</span>
                    <span className="text-[12px] text-white/70 truncate">{a.title}</span>
                    <span className="ml-auto text-[11px] text-primary cursor-pointer hover:underline flex-shrink-0">View →</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats ───────────────────────────────────────── */}
      <section className="py-16 px-6 border-y border-white/[0.04]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map(s => (
            <div key={s.label}>
              <div className="text-4xl font-black mb-1"
                style={{ background: "linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.6) 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {s.value}
              </div>
              <div className="text-[12px] text-white/40 font-medium uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── Features ────────────────────────────────────── */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-[11px] font-semibold text-primary uppercase tracking-widest mb-4">
              Features
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4">
              Full-stack supply chain{" "}
              <span style={{ background: "linear-gradient(135deg, #8B5CF6, #10B981)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                intelligence
              </span>
            </h2>
            <p className="text-white/50 text-lg max-w-xl mx-auto">From raw crawl data to executed purchase order — fully automated, human approved.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title}
                className="relative p-7 rounded-2xl border border-white/[0.07] hover:border-white/[0.12] transition-all duration-500 group overflow-hidden"
                style={{ background: "rgba(255,255,255,0.02)", backdropFilter: "blur(10px)" }}>
                {/* Hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: `radial-gradient(circle at 50% 0%, ${f.glow} 0%, transparent 70%)` }} />

                <div className="relative">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-lg`}>
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                  <p className="text-[14px] text-white/55 leading-relaxed mb-5">{f.description}</p>
                  <ul className="space-y-2">
                    {f.bullets.map(b => (
                      <li key={b} className="flex items-center gap-2 text-[13px] text-white/40">
                        <CheckCircle className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 text-[11px] font-semibold text-[#10B981] uppercase tracking-widest mb-4">
              How It Works
            </div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight">
              Live supply chain intel,{" "}
              <span style={{ background: "linear-gradient(135deg, #10B981, #6366F1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                in 4 steps
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-0">
            {steps.map((s, i) => (
              <div key={s.n} className="relative flex flex-col items-center text-center md:items-start md:text-left p-6">
                {/* Connector line */}
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-[2.5rem] left-[calc(50%+1.5rem)] right-0 h-px"
                    style={{ background: "linear-gradient(90deg, rgba(139,92,246,0.4), transparent)" }} />
                )}
                <div className="w-10 h-10 rounded-full border border-primary/40 bg-primary/10 flex items-center justify-center text-[11px] font-black text-primary mb-4 shadow-[0_0_20px_rgba(139,92,246,0.2)] flex-shrink-0">
                  {s.n}
                </div>
                <h3 className="text-[15px] font-bold mb-2">{s.title}</h3>
                <p className="text-[13px] text-white/45">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Banner ──────────────────────────────────── */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto rounded-3xl overflow-hidden"
          style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.15) 0%, rgba(16,185,129,0.08) 100%)", border: "1px solid rgba(139,92,246,0.2)" }}>
          <div className="p-12 text-center">
            <TrendingUp className="w-12 h-12 text-primary mx-auto mb-6 opacity-80" />
            <h2 className="text-4xl font-black tracking-tight mb-4">
              Ready to automate your procurement intelligence?
            </h2>
            <p className="text-white/50 mb-8 text-lg">Set up your first monitor in under 2 minutes. No credit card required.</p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link href="/signup"
                className="flex items-center gap-2.5 px-8 py-4 rounded-2xl text-[15px] font-bold text-white transition-all duration-300 hover:-translate-y-0.5"
                style={{ background: "linear-gradient(135deg, #8B5CF6, #5B21B6)", boxShadow: "0 8px 32px rgba(139,92,246,0.45)" }}>
                Start Free Trial
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/login" className="text-[14px] font-medium text-white/50 hover:text-white transition-colors">
                Already have an account? Sign in →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────── */}
      <footer className="py-12 px-6 border-t border-white/[0.05]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-[8px] bg-gradient-to-br from-[#8B5CF6] to-[#4C1D95] flex items-center justify-center text-white font-bold text-xs shadow-[0_0_12px_rgba(139,92,246,0.4)]">
              S
            </div>
            <span className="font-semibold text-white/80">SupplyIntel</span>
          </div>
          <p className="text-[12px] text-white/30">
            Built with TinyFish · Gemini 2.5 Flash · Temporal · MongoDB · Next.js
          </p>
          <div className="flex items-center gap-6 text-[12px] text-white/30">
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="/signup" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
