"use client"

import { Sidebar } from "./Sidebar"
import { TopNav } from "./TopNav"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-transparent relative isolate">
      {/* Noise Texture */}
      <div className="noise-overlay" />

      {/* Controlled Soft Ambient Lighting (2-3 radial spots) */}
      <div className="fixed inset-0 pointer-events-none -z-10" 
           style={{ 
             backgroundImage: `
               radial-gradient(circle at 15% 0%, rgba(139, 92, 246, 0.08) 0%, transparent 45%),
               radial-gradient(circle at 85% 10%, rgba(56, 189, 248, 0.05) 0%, transparent 40%)
             `
           }} 
      />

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
