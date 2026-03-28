"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuthStore } from "@/lib/stores/auth-store"
import { Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const login = useAuthStore(s => s.login)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    try {
      await login(email, password)
      router.push("/dashboard")
    } catch {
      setError("Invalid credentials. Try any email + password.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#06060A] flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div style={{ position: "absolute", top: "-20%", right: "10%", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)", borderRadius: "50%" }} />
        <div style={{ position: "absolute", bottom: "10%", left: "-5%", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(16,185,129,0.06) 0%, transparent 70%)", borderRadius: "50%" }} />
      </div>

      {/* Back to home */}
      <Link href="/" className="fixed top-6 left-6 flex items-center gap-2 text-[13px] text-white/40 hover:text-white transition-colors">
        <span>←</span> SupplyIntel
      </Link>

      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#4C1D95] flex items-center justify-center text-white font-black text-xl shadow-[0_0_30px_rgba(139,92,246,0.5)] mb-4">
            S
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">Welcome back</h1>
          <p className="text-white/40 text-sm mt-1">Sign in to your SupplyIntel account</p>
        </div>

        {/* Card */}
        <div className="relative p-8 rounded-2xl border border-white/[0.08]"
          style={{ background: "rgba(255,255,255,0.025)", backdropFilter: "blur(20px)", boxShadow: "0 40px 80px rgba(0,0,0,0.5)" }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[13px] font-semibold text-white/60 mb-2">Email</label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[14px] text-white placeholder:text-white/25 focus:outline-none focus:ring-1 focus:ring-[#8B5CF6] focus:border-[#8B5CF6]/50 transition-all"
              />
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-white/60 mb-2">Password</label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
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
              id="login-submit"
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-[15px] font-bold text-white transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
              style={{ background: "linear-gradient(135deg, #8B5CF6, #5B21B6)", boxShadow: isLoading ? "none" : "0 8px 32px rgba(139,92,246,0.4)" }}>
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>

          {/* Demo hint */}
          <div className="mt-6 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-center">
            <p className="text-[12px] text-white/35">
              <span className="text-white/50 font-medium">Demo:</span> Enter any email + password to access the dashboard
            </p>
          </div>
        </div>

        <p className="text-center text-[13px] text-white/35 mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#8B5CF6] hover:text-[#A78BFA] transition-colors font-medium">
            Sign up free →
          </Link>
        </p>
      </div>
    </div>
  )
}
