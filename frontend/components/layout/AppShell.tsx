"use client"

import { Sidebar } from "./Sidebar"
import { TopNav } from "./TopNav"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-transparent relative isolate">
      {/* Noise Texture */}
      <div className="noise-overlay" />

      {/* Controlled Soft Ambient Lighting (2-3 radial spots) */}
        <div className="fixed inset-0 -z-10 pointer-events-none">
          <div className="absolute inset-0" style={{
            background: `
              radial-gradient(ellipse at 20% 0%, rgba(232,134,12,0.06) 0%, transparent 50%),
              radial-gradient(ellipse at 80% 100%, rgba(232,134,12,0.03) 0%, transparent 50%)
            `
          }} />
        </div>

      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen">
        <TopNav />
        <main className="flex-1 overflow-x-hidden pt-8 pb-12 px-8 z-10">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
