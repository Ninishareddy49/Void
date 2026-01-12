import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

interface CashFlowDataPoint {
  date: string
  income: number
  expenses: number
}

interface CashFlowChartProps {
  data: CashFlowDataPoint[]
  height?: number
}

export function CashFlowChart({ data, height = 300 }: CashFlowChartProps) {
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const formatCurrency = (value: number) => `₹${value.toLocaleString('en-IN')}`

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.4} />
            <stop offset="50%" stopColor="#10b981" stopOpacity={0.15} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.4} />
            <stop offset="50%" stopColor="#f43f5e" stopOpacity={0.15} />
            <stop offset="100%" stopColor="#f43f5e" stopOpacity={0} />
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
          tickFormatter={(v) => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}`}
          stroke="transparent"
          tick={{ fill: 'rgba(255,255,255,0.35)', fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          dx={-10}
          width={50}
        />
        
        <Tooltip
          content={({ active, payload, label }) => {
            if (active && payload && payload.length) {
              return (
                <div className="bg-[#0c0c0c]/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
                  <p className="text-white font-semibold text-sm mb-2">{formatDate(String(label))}</p>
                  {payload.map((entry, index) => (
                    <p key={index} className="text-sm" style={{ color: entry.color }}>
                      {entry.name}: {formatCurrency(entry.value as number)}
                    </p>
                  ))}
                </div>
              )
            }
            return null
          }}
        />
        
        <Legend
          verticalAlign="top"
          align="right"
          height={40}
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span className="text-white/50 text-xs font-medium ml-1">{value}</span>
          )}
        />
        
        <Area
          type="monotone"
          dataKey="expenses"
          name="Expenses"
          stroke="#f43f5e"
          strokeWidth={2}
          fill="url(#expenseGradient)"
          dot={false}
          activeDot={{ r: 4, fill: '#f43f5e', stroke: '#0c0c0c', strokeWidth: 2 }}
        />
        
        <Area
          type="monotone"
          dataKey="income"
          name="Income"
          stroke="#10b981"
          strokeWidth={2}
          fill="url(#incomeGradient)"
          dot={false}
          activeDot={{ r: 4, fill: '#10b981', stroke: '#0c0c0c', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
