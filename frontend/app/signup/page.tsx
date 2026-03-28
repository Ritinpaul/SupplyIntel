"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/stores/auth-store"
import { Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle } from "lucide-react"

const perks = [
  "Monitor unlimited supplier URLs",
  "AI-generated risk intelligence",
  "Autonomous RFQ & PO execution",
]

export default function SignupPage() {
  const router = useRouter()
  const signup = useAuthStore(s => s.signup)
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }
    setIsLoading(true)
    try {
      await signup(form.name, form.email, form.password)
      router.push("/dashboard")
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0D0907] flex relative overflow-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div style={{ position: "absolute", top: "-10%", left: "30%", width: "600px", height: "600px", background: "radial-gradient(circle, rgba(232,134,12,0.1) 0%, transparent 70%)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "5%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(16,185,129,0.07) 0%, transparent 70%)", borderRadius: "50%" }} />
      </div>

      {/* Left panel — value prop */}
      <div className="hidden lg:flex flex-col justify-between w-[45%] p-12 border-r border-white/[0.05]"
        style={{ background: "linear-gradient(135deg, rgba(232,134,12,0.06) 0%, transparent 60%)" }}>
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[10px] bg-gradient-to-br from-[#E8860C] to-[#B45309] flex items-center justify-center text-white font-black shadow-[0_0_20px_rgba(232,134,12,0.4)]">
            S
          </div>
          <span className="font-bold text-[17px] tracking-tight text-white">SupplyIntel</span>
        </Link>

        <div>
          <h2 className="text-4xl font-black tracking-tight leading-tight mb-6">
            Your supply chain<br />
            <span style={{ background: "linear-gradient(135deg, #E8860C, #FBBF24)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              never sleeps.
            </span>
            <br />Neither do we.
          </h2>
          <p className="text-white/45 text-[15px] leading-relaxed mb-8">
            SupplyIntel monitors your supplier network 24/7, detects risk in real-time, and executes procurement actions autonomously.
          </p>
          <ul className="space-y-3">
            {perks.map(p => (
              <li key={p} className="flex items-center gap-3 text-[14px] text-white/60">
                <CheckCircle className="w-4 h-4 text-[#10B981] flex-shrink-0" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-[12px] text-white/20">
          Powered by TinyFish · Gemini 2.5 Flash · Temporal Workflows
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <Link href="/" className="lg:hidden fixed top-6 left-6 flex items-center gap-2 text-[13px] text-white/40 hover:text-white transition-colors">
          ← SupplyIntel
        </Link>

        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#E8860C] to-[#B45309] flex items-center justify-center text-white font-black text-xl shadow-[0_0_30px_rgba(232,134,12,0.5)] mx-auto mb-4 lg:hidden">
              S
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">Create your account</h1>
            <p className="text-white/40 text-sm mt-1">Start monitoring in under 2 minutes</p>
          </div>

          <div className="p-8 rounded-2xl border border-white/[0.08]"
            style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(20px)", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-white/60 mb-2">Full Name</label>
                <input
                  id="signup-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="Alex Chen"
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:ring-1 focus:ring-[#8B5CF6] focus:border-[#8B5CF6]/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-white/60 mb-2">Work Email</label>
                <input
                  id="signup-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  placeholder="you@company.com"
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:ring-1 focus:ring-[#8B5CF6] focus:border-[#8B5CF6]/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-white/60 mb-2">Password</label>
                <div className="relative">
                  <input
                    id="signup-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    placeholder="Min. 6 characters"
                    className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 pr-12 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:ring-1 focus:ring-[#8B5CF6] focus:border-[#8B5CF6]/50 transition-all"
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl border border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[13px] text-[#FDA4AF]">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              <button
                id="signup-submit"
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-[15px] font-bold text-white transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0 mt-2"
                style={{ background: "linear-gradient(135deg, #E8860C, #B45309)", boxShadow: isLoading ? "none" : "0 8px 32px rgba(232,134,12,0.4)" }}>
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account...
                  </span>
                ) : (
                  <>Create Free Account <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>
          </div>

          <p className="text-center text-[13px] text-white/35 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-[#E8860C] hover:text-[#FBBF24] transition-colors font-medium">
              Sign in →
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
