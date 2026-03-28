"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { ArrowRight, ArrowUpRight, Shield, Zap, Brain, Globe, AlertTriangle, TrendingUp, Activity, Eye, BarChart3, Bell, Lock, Sparkles, CheckCircle, Package, Search } from "lucide-react"

const TICKER_ALERTS = [
  "🔴 CRITICAL: Samsung 5nm NAND — price spike +28%",
  "🟡 WARNING: Murata MLCC lead time extended 8 days",
  "🟢 INFO: LME Copper spot price stabilizing (-0.3%)",
  "🔴 CRITICAL: Mouser Electronics — out of stock signal detected",
  "🟡 WARNING: TSMC advanced packaging capacity alert",
]

const capabilities = [
  "Supply Monitor", "Risk Intelligence", "Price Tracking", "Lead Time Alerts",
  "RFQ Automation", "Purchase Orders", "Supplier Audit", "Anomaly Detection",
  "Trend Forecasting", "Geo-Risk Maps", "Compliance Check", "API Integration",
  "Custom Dashboards", "Multi-Source Intel",
]

const capColors = [
  "bg-[#FF6B2C] text-white", "bg-[#7C3AED] text-white", "bg-[#10B981] text-white",
  "bg-[#3B82F6] text-white", "bg-[#F59E0B] text-white", "bg-[#EC4899] text-white",
  "bg-[#8B5CF6] text-white", "bg-[#06B6D4] text-white", "bg-[#FF6B2C] text-white",
  "bg-[#7C3AED] text-white", "bg-[#10B981] text-white", "bg-[#3B82F6] text-white",
  "bg-[#F59E0B] text-white", "bg-[#EC4899] text-white",
]

export default function LandingPage() {
  const [tickerIndex, setTickerIndex] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setTickerIndex(i => (i + 1) % TICKER_ALERTS.length), 3500)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="min-h-screen bg-white text-gray-900 overflow-x-hidden" style={{ fontFamily: "'Manrope', sans-serif" }}>

      {/* ─── Navigation ──────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 border-b border-gray-100"
        style={{ backdropFilter: "blur(20px)" }}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#7C3AED] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-[18px] tracking-tight text-gray-900">Supply<span className="text-[#7C3AED]">Intel</span></span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {["Features", "How It Works", "Capabilities"].map(item => (
              <a key={item} href={`#${item.toLowerCase().replace(/ /g, "-")}`}
                className="text-[13px] font-bold text-gray-400 hover:text-gray-900 transition-colors duration-300">
                {item}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-[13px] font-bold text-gray-500 hover:text-gray-900 transition-colors px-4 py-2">
              Sign In
            </Link>
            <Link href="/signup"
              className="text-[13px] font-extrabold px-6 py-2.5 rounded-full bg-[#7C3AED] text-white hover:bg-[#6D28D9] transition-all duration-300 hover:-translate-y-0.5 shadow-[0_4px_16px_rgba(124,58,237,0.3)]">
              Get Started →
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── Hero Section ────────────────────────────────── */}
      <section className="pt-28 pb-8 px-6 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-6">
            {/* Announcement pill */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#7C3AED]/10 text-[12px] font-bold text-[#7C3AED] mb-8">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              Powered by TinyFish + Gemini 2.5 Flash
            </div>

            {/* Giant display text */}
            <h1 className="text-[clamp(56px,11vw,150px)] font-black tracking-tighter leading-[0.9] mb-6">
              <span className="text-gray-900">SUPPLY</span>
              <span className="text-[#7C3AED]">INTEL</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-500 max-w-lg mx-auto font-semibold leading-relaxed mb-2">
              AI agents that make supply chain monitoring <span className="text-[#FF6B2C] font-extrabold">easy</span> and even <span className="text-[#10B981] font-extrabold">exciting</span>
            </p>
          </div>
        </div>
      </section>

      {/* ─── Bento Grid Section ──────────────────────────── */}
      <section className="px-6 pb-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 auto-rows-auto">

            {/* Card 1 — Large orange feature card */}
            <div className="md:col-span-5 rounded-[28px] p-8 relative overflow-hidden min-h-[320px] flex flex-col justify-between"
              style={{ background: "linear-gradient(135deg, #FF6B2C, #FF8F5E)" }}>
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-[11px] font-bold text-white mb-6">
                  <Sparkles className="w-3.5 h-3.5" /> CORE FEATURE
                </div>
                <h2 className="text-[28px] font-extrabold leading-tight text-white mb-3">
                  Monitor & analyze your entire supplier network automatically
                </h2>
              </div>
              <div className="flex items-end justify-between">
                <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-5 py-3">
                  <div className="text-[32px] font-black text-white leading-none">100+</div>
                  <div className="text-[11px] font-bold text-white/70 uppercase tracking-wider">Sources</div>
                </div>
                <Link href="/dashboard" className="flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#FF6B2C] text-[13px] font-extrabold hover:shadow-lg transition-all hover:-translate-y-0.5">
                  View Dashboard <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Card 2 — Light card with purple accent */}
            <div className="md:col-span-4 rounded-[28px] p-7 bg-gray-50 border border-gray-100 text-gray-900 min-h-[320px] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-full bg-[#7C3AED]/10 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-[#7C3AED]" />
                  </div>
                  <Link href="#features" className="text-[12px] font-bold text-gray-400 hover:text-gray-900 transition-colors px-3 py-1.5 rounded-full border border-gray-200 hover:border-gray-400">
                    Read more
                  </Link>
                </div>
                <h3 className="text-[22px] font-extrabold leading-snug text-gray-900 mb-2">
                  Comfortable monitoring conditions — fully organized process
                </h3>
                <p className="text-[14px] text-gray-500 font-medium leading-relaxed">
                  TinyFish agents crawl supplier sites 24/7 extracting prices, lead times, and stock levels.
                </p>
              </div>
              <div className="flex items-center gap-2 mt-4">
                <ArrowUpRight className="w-5 h-5 text-[#7C3AED]" />
              </div>
            </div>

            {/* Card 3 — Purple feature card */}
            <div className="md:col-span-3 rounded-[28px] p-7 min-h-[320px] flex flex-col justify-between"
              style={{ background: "linear-gradient(135deg, #7C3AED, #9F67FF)" }}>
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center mb-5">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-[20px] font-extrabold text-white leading-snug mb-2">
                  First 10 alerts free from your supplier network
                </h3>
              </div>
              <Link href="/signup" className="text-[13px] font-bold text-white/80 hover:text-white transition-colors flex items-center gap-1.5">
                Get started <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Card 4 — Stats card */}
            <div className="md:col-span-3 rounded-[28px] p-7 bg-gray-50 border border-gray-100 flex flex-col justify-center items-center text-center">
              <div className="text-[48px] font-black text-[#7C3AED] leading-none mb-1">&lt;5min</div>
              <div className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">Alert Latency</div>
            </div>

            {/* Card 5 — Risk Analysis (green) */}
            <div className="md:col-span-5 rounded-[28px] p-7 bg-[#10B981] text-white min-h-[240px] flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                    <Brain className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[11px] font-bold text-white/70 uppercase tracking-widest">Gemini AI</span>
                </div>
                <h3 className="text-[24px] font-extrabold leading-tight mb-2">
                  AI-powered risk scoring with predictive intelligence
                </h3>
                <p className="text-[14px] text-white/70 font-medium">
                  Every crawl analyzed by Gemini 2.5 Flash — detecting price spikes, anomalies, and geopolitical risks.
                </p>
              </div>
            </div>

            {/* Card 6 — Dashboard mockup (dark) */}
            <div className="md:col-span-4 rounded-[28px] p-5 bg-[#1A1A2E] text-white overflow-hidden min-h-[240px]">
              <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-4">Live Dashboard Preview</div>
              <div className="space-y-2.5">
                {[
                  { sev: "CRITICAL", title: "Samsung 5nm — price spike +28%", color: "#F43F5E" },
                  { sev: "WARNING", title: "Murata MLCC — lead time +8d", color: "#F59E0B" },
                  { sev: "INFO", title: "LME Copper stabilizing (-0.3%)", color: "#10B981" },
                ].map(a => (
                  <div key={a.title} className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                    <span className="text-[8px] font-black px-2 py-1 rounded-lg flex-shrink-0"
                      style={{ color: a.color, background: `${a.color}15`, border: `1px solid ${a.color}30` }}>{a.sev}</span>
                    <span className="text-[11px] text-white/60 truncate font-medium">{a.title}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-end gap-1.5 h-16">
                {[40, 55, 42, 68, 35, 82, 47, 62, 38].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t transition-all"
                    style={{
                      height: `${h}%`,
                      background: h > 70 ? "#F43F5E" : h > 50 ? "#F59E0B" : "#10B981",
                      opacity: 0.6
                    }} />
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── How It Works ────────────────────────────────── */}
      <section id="how-it-works" className="px-6 py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-[36px] md:text-[48px] font-black tracking-tight leading-tight mb-14 text-center">
            Your supply chain intel,<br />
            <span className="text-[#7C3AED]">in 4 simple steps:</span>
          </h2>

          <div className="grid md:grid-cols-4 gap-6">
            {[
              { n: "01", title: "Define Suppliers", desc: "Add supplier URLs and set crawl frequency", icon: Search, color: "#FF6B2C" },
              { n: "02", title: "Agents Crawl", desc: "TinyFish navigates & extracts live data", icon: Globe, color: "#7C3AED" },
              { n: "03", title: "AI Analyzes", desc: "Gemini scores risk and detects anomalies", icon: Brain, color: "#10B981" },
              { n: "04", title: "You Approve", desc: "Review alerts and approve actions", icon: Shield, color: "#3B82F6" },
            ].map(s => (
              <div key={s.n} className="text-center group bg-white rounded-[24px] p-8 border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 mx-auto transition-transform group-hover:scale-110 group-hover:-rotate-3"
                  style={{ background: `${s.color}12` }}>
                  <s.icon className="w-7 h-7" style={{ color: s.color }} />
                </div>
                <div className="text-[11px] font-black uppercase tracking-widest mb-2" style={{ color: s.color }}>
                  Step {s.n}
                </div>
                <h3 className="text-[18px] font-extrabold mb-1.5 text-gray-900">{s.title}</h3>
                <p className="text-[13px] text-gray-400 font-medium">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features Grid ───────────────────────────────── */}
      <section id="features" className="px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#7C3AED]/10 text-[11px] font-bold text-[#7C3AED] uppercase tracking-widest mb-4">
              Features
            </div>
            <h2 className="text-[36px] md:text-[48px] font-black tracking-tight">
              Full-stack supply chain <span className="text-[#10B981]">intelligence</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {[
              {
                icon: Globe, color: "#FF6B2C", bg: "#FFF5F0",
                title: "Autonomous Monitoring",
                desc: "TinyFish agents crawl supplier sites 24/7 — prices, lead times, stock levels, regulatory changes.",
                bullets: ["Multi-URL per supplier", "Custom crawl schedules", "Screenshot capture"],
              },
              {
                icon: Brain, color: "#7C3AED", bg: "#F5F0FF",
                title: "Gemini AI Risk Analysis",
                desc: "Every crawl analyzed by Gemini 2.5 Flash detecting price spikes, anomalies, and geopolitical risks.",
                bullets: ["Predictive risk scoring", "Anomaly detection", "Trend forecasting"],
              },
              {
                icon: Zap, color: "#10B981", bg: "#F0FFF8",
                title: "Execution Engine",
                desc: "When risk is detected, agents draft RFQs and POs. You review and approve — the agent handles the rest.",
                bullets: ["RFQ automation", "PO submission", "Human-in-the-loop"],
              },
            ].map(f => (
              <div key={f.title} className="rounded-[28px] p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-100"
                style={{ background: f.bg }}>
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6"
                  style={{ background: `${f.color}20` }}>
                  <f.icon className="w-7 h-7" style={{ color: f.color }} />
                </div>
                <h3 className="text-[20px] font-extrabold mb-3" style={{ color: f.color }}>{f.title}</h3>
                <p className="text-[14px] text-gray-500 font-medium leading-relaxed mb-5">{f.desc}</p>
                <ul className="space-y-2">
                  {f.bullets.map(b => (
                    <li key={b} className="flex items-center gap-2 text-[13px] text-gray-500 font-medium">
                      <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: f.color }} />
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Capabilities Tag Cloud ──────────────────────── */}
      <section id="capabilities" className="px-6 pb-20">
        <div className="max-w-5xl mx-auto bg-gray-50 rounded-[32px] p-10 md:p-14 border border-gray-100">
          <h2 className="text-[32px] md:text-[44px] font-black tracking-tight leading-tight mb-10 text-center">
            Built to handle<br />
            <span className="text-[#7C3AED]">any supply chain challenge:</span>
          </h2>

          <div className="flex flex-wrap gap-3 justify-center">
            {capabilities.map((cap, i) => (
              <span key={cap}
                className={`px-5 py-2.5 rounded-full text-[13px] font-bold transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-default ${capColors[i % capColors.length]}`}>
                {cap}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Stats Bar ──────────────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: "100+", label: "Supplier Sources", color: "#FF6B2C" },
            { value: "<5min", label: "Alert Latency", color: "#7C3AED" },
            { value: "99.9%", label: "Uptime SLA", color: "#10B981" },
            { value: "$2.5M+", label: "Automated", color: "#3B82F6" },
          ].map(s => (
            <div key={s.label} className="bg-gray-50 border border-gray-100 rounded-[24px] p-6 text-center hover:shadow-lg hover:-translate-y-0.5 transition-all">
              <div className="text-[36px] font-black mb-1" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── CTA Banner ──────────────────────────────────── */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-[32px] overflow-hidden relative"
            style={{ background: "linear-gradient(135deg, #7C3AED, #9F67FF)" }}>
            <div className="p-12 md:p-16 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-[12px] font-bold text-white mb-8">
                <Sparkles className="w-4 h-4" /> No credit card required
              </div>
              <h2 className="text-[36px] md:text-[52px] font-black tracking-tight leading-[1.05] mb-5 text-white">
                Ready to automate your<br />procurement intelligence?
              </h2>
              <p className="text-white/80 mb-10 text-lg font-semibold">Set up your first monitor in under 2 minutes.</p>
              <div className="flex items-center justify-center gap-4 flex-wrap">
                <Link href="/signup"
                  className="group flex items-center gap-3 px-10 py-4 rounded-full text-[16px] font-extrabold bg-white text-[#7C3AED] hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link href="/login" className="text-[14px] font-bold text-white/80 hover:text-white transition-colors">
                  Already have an account? Sign in →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Footer ──────────────────────────────────────── */}
      <footer className="py-14 px-6 border-t border-gray-100 bg-gray-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#7C3AED] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-extrabold text-gray-700">Supply<span className="text-[#7C3AED]">Intel</span></span>
          </div>
          <p className="text-[12px] text-gray-400 font-medium">
            Built with TinyFish · Gemini 2.5 Flash · Temporal · MongoDB · Next.js
          </p>
          <div className="flex items-center gap-6 text-[12px] text-gray-400 font-bold">
            <Link href="/dashboard" className="hover:text-gray-900 transition-colors">Dashboard</Link>
            <Link href="/login" className="hover:text-gray-900 transition-colors">Sign In</Link>
            <Link href="/signup" className="hover:text-gray-900 transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
