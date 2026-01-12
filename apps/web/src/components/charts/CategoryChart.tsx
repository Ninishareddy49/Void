import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'

interface CategoryDataPoint {
  name: string
  value: number
  color?: string
}

interface CategoryChartProps {
  data: CategoryDataPoint[]
  height?: number
}

const CATEGORY_COLORS = [
  '#00d4ff', // Cyan primary
  '#f43f5e', // Rose
  '#10b981', // Emerald
  '#8b5cf6', // Violet
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#06b6d4', // Cyan secondary
  '#14b8a6', // Teal
]

export function CategoryChart({ data, height = 280 }: CategoryChartProps) {
  const dataWithColors = data.map((item, index) => ({
    ...item,
    color: item.color || CATEGORY_COLORS[index % CATEGORY_COLORS.length]
  }))

  const total = data.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="flex items-center justify-between gap-6">
      {/* Donut Chart */}
      <div className="flex-shrink-0" style={{ width: height * 0.65, height: height * 0.65 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dataWithColors}
              cx="50%"
              cy="50%"
              innerRadius="65%"
              outerRadius="95%"
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {dataWithColors.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color}
                  style={{
                    filter: 'drop-shadow(0 0 8px rgba(0, 0, 0, 0.3))'
                  }}
                />
              ))}
            </Pie>
            
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  const percentage = ((data.value / total) * 100).toFixed(1)
                  return (
                    <div className="bg-[#0c0c0c]/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
                      <p className="text-white font-semibold text-sm">{data.name}</p>
                      <p className="text-white/60 text-sm">
                        ₹{data.value.toLocaleString('en-IN')} ({percentage}%)
                      </p>
                    </div>
                  )
                }
                return null
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex-1 space-y-3">
        {dataWithColors.slice(0, 6).map((item, index) => {
          const percentage = ((item.value / total) * 100).toFixed(0)
          return (
            <div key={index} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div 
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-white/60 text-sm truncate">{item.name}</span>
              </div>
              <span className="text-white/40 text-xs font-medium">{percentage}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
