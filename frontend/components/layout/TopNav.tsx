"use client"

import { Search, Bell, LogOut, ChevronDown } from "lucide-react"
import { useAuthStore } from "@/lib/stores/auth-store"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"

export function TopNav() {
  const { user, logout } = useAuthStore()
  const router = useRouter()
  const [showUserMenu, setShowUserMenu] = useState(false)

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <header className="h-20 bg-transparent flex items-center justify-between px-10 relative z-20">
      <form 
        onSubmit={(e) => {
          e.preventDefault()
          toast.info("Global search is coming in the next release.")
        }}
        className="flex items-center gap-4 w-[400px] relative group"
      >
        <Search className="w-4 h-4 text-text-tertiary absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-primary transition-colors" />
        <input
          type="text"
          placeholder="Search suppliers, SKUs, or intel..."
          className="bg-white/[0.03] backdrop-blur-md border border-white/[0.05] rounded-2xl pl-11 pr-4 py-2.5 text-[13px] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white/[0.05] w-full transition-all shadow-inner focus:shadow-[0_0_20px_rgba(139,92,246,0.15)] placeholder:text-text-tertiary"
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-text-tertiary font-mono px-1.5 py-0.5 rounded-lg border border-white/5 bg-white/[0.02]">
          Enter ↵
        </div>
      </form>

      <div className="flex items-center gap-4">
        {/* Bell */}
        <div className="relative cursor-pointer text-text-tertiary hover:text-white transition-colors p-2 rounded-xl hover:bg-white/[0.05]">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-[#F43F5E] shadow-[0_0_10px_rgba(244,63,94,0.8)] rounded-full animate-pulse-slow" />
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 cursor-pointer group p-1.5 pr-3 rounded-2xl hover:bg-white/[0.05] transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-white/[0.05] overflow-hidden border border-white/10 group-hover:border-primary/50 group-hover:shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all flex-shrink-0">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary to-[#5B21B6] flex items-center justify-center text-white text-xs font-bold">
                  {user?.name?.charAt(0) ?? "?"}
                </div>
              )}
            </div>
            {user && (
              <div className="hidden md:block text-left">
                <div className="text-[13px] font-semibold text-white leading-tight">{user.name}</div>
                <div className="text-[10px] text-text-tertiary">{user.role}</div>
              </div>
            )}
            <ChevronDown className="w-3.5 h-3.5 text-text-tertiary hidden md:block" />
          </button>

          {showUserMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
              <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl border border-white/[0.08] z-50 overflow-hidden shadow-2xl"
                style={{ background: "rgba(13,13,20,0.95)", backdropFilter: "blur(20px)" }}>
                <div className="p-3 border-b border-white/[0.06]">
                  <div className="text-[13px] font-semibold text-white">{user?.name}</div>
                  <div className="text-[11px] text-text-tertiary truncate mt-0.5">{user?.email}</div>
                </div>
                <div className="p-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-[#FDA4AF] hover:bg-[#F43F5E]/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
