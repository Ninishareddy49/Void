import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts'

interface SpendingDataPoint {
  date: string
  amount: number
  dayOfWeek: number
}

interface SpendingTrendChartProps {
  data: SpendingDataPoint[]
  height?: number
}

export function SpendingTrendChart({ data, height = 200 }: SpendingTrendChartProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { weekday: 'short' })
  }

  const isWeekend = (dayOfWeek: number) => dayOfWeek === 0 || dayOfWeek === 6

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }} barCategoryGap="20%">
        <defs>
          <linearGradient id="weekendGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity={1} />
            <stop offset="100%" stopColor="#00d4ff" stopOpacity={0.6} />
          </linearGradient>
          <linearGradient id="weekdayGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0891b2" stopOpacity={0.8} />
            <stop offset="100%" stopColor="#0891b2" stopOpacity={0.4} />
          </linearGradient>
        </defs>
        
        <CartesianGrid 
          strokeDasharray="0" 
          stroke="rgba(255,255,255,0.03)" 
          vertical={false}
        />
        
        <XAxis
          dataKey="date"
          tickFormatter={formatDate}
          stroke="transparent"
          tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          dy={10}
        />
        
        <YAxis
          tickFormatter={(v) => `$${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
          stroke="transparent"
          tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          dx={-10}
          width={50}
        />
        
        <Tooltip
          cursor={{ fill: 'rgba(255,255,255,0.02)', radius: 8 }}
          content={({ active, payload }) => {
            if (active && payload && payload.length) {
              const data = payload[0].payload
              return (
                <div className="bg-[#0c0c0c]/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
                  <p className="text-white font-semibold text-sm mb-1">{formatDate(data.date)}</p>
                  <p className="text-cyan-400 text-sm">
                    ${data.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </div>
              )
            }
            return null
          }}
        />
        
        <Bar
          dataKey="amount"
          radius={[6, 6, 0, 0]}
          maxBarSize={50}
        >
          {data.map((entry, index) => (
            <Cell 
              key={`cell-${index}`} 
              fill={isWeekend(entry.dayOfWeek) ? 'url(#weekendGradient)' : 'url(#weekdayGradient)'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
