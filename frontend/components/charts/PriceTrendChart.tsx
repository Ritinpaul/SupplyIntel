"use client"

import { 
  Area, 
  AreaChart, 
  CartesianGrid, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis 
} from "recharts"

const defaultData = [
  { date: "Mar 1", price: 10.50, competitor: 11.20 },
  { date: "Mar 5", price: 10.50, competitor: 11.00 },
  { date: "Mar 10", price: 10.80, competitor: 10.90 },
  { date: "Mar 15", price: 11.20, competitor: 11.10 },
  { date: "Mar 20", price: 12.50, competitor: 11.50 },
  { date: "Mar 25", price: 14.50, competitor: 12.00 }, // Spike!
]

export function PriceTrendChart({ data = defaultData }: { data?: any[] }) {
  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
          <defs>
            {/* Advanced Filters for Line Glow */}
            <filter id="glowComp" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            
            <filter id="glowPrice" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Smooth Fill Gradients */}
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity={0.4} />
              <stop offset="70%" stopColor="#F43F5E" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorComp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E8860C" stopOpacity={0.25} />
              <stop offset="100%" stopColor="#E8860C" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid 
            strokeDasharray="4 4" 
            vertical={false} 
            stroke="rgba(255,255,255,0.06)" 
          />
          
          <XAxis 
            dataKey="date" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)", fontWeight: 600 }} 
            dy={15}
          />
          
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 11, fill: "rgba(255,255,255,0.4)", fontWeight: 600 }} 
            tickFormatter={(value) => `$${value}`}
          />
          
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "rgba(10, 10, 14, 0.8)", 
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "12px",
              boxShadow: "0 10px 40px -10px rgba(0, 0, 0, 0.8)",
              backdropFilter: "blur(12px)",
              color: "white",
              fontWeight: 600
            }} 
            itemStyle={{ color: "#FFF", fontSize: "14px" }}
            labelStyle={{ color: "rgba(255,255,255,0.5)", marginBottom: "4px" }}
            cursor={{ stroke: "rgba(255,255,255,0.1)", strokeWidth: 1, strokeDasharray: "4 4" }}
          />
          
          {/* Baseline Comp - basis smoothing */}
          <Area 
            type="monotone" 
            dataKey="competitor" 
            stroke="#E8860C" 
            fill="url(#colorComp)" 
            strokeWidth={3}
            filter="url(#glowComp)"
            animationDuration={1500}
          />
          
          {/* Spiking Price - basis smoothing with heavier glow */}
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke="#F43F5E" 
            fill="url(#colorPrice)" 
            strokeWidth={3}
            filter="url(#glowPrice)"
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
