"use client"

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"

const defaultData = [
  { name: "Critical", value: 4, color: "#F43F5E" },
  { name: "Warning", value: 12, color: "#F59E0B" },
  { name: "Healthy", value: 84, color: "#10B981" },
]

export function RiskDistributionChart({ data = defaultData }: { data?: any[] }) {
  return (
    <div className="h-[250px] w-[250px] relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <defs>
            <filter id="pieGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={75}
            outerRadius={95}
            paddingAngle={6}
            dataKey="value"
            stroke="none"
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color} 
                filter={entry.name === "Critical" ? "url(#pieGlow)" : ""}
              />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "rgba(10, 10, 14, 0.9)", 
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "12px",
              boxShadow: "0 10px 40px -10px rgba(0, 0, 0, 0.8)",
              color: "white",
              fontWeight: 600
            }}
            itemStyle={{ color: "#FFF" }}
            formatter={(value) => [`${value}%`, 'Entities']}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute top-1/2 left-1/2 -translate-x-[48%] -translate-y-1/2 text-center pointer-events-none flex flex-col items-center justify-center">
        <div className="text-[36px] font-bold tracking-tighter text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)]">16%</div>
        <div className="text-[10px] text-danger font-bold uppercase tracking-[0.2em] mt-0.5">At Risk</div>
      </div>
    </div>
  )
}
