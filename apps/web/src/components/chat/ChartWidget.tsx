import { motion } from 'framer-motion'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Legend, CartesianGrid
} from 'recharts'
import { useTheme } from '../../context/ThemeContext'
import type { ChatWidget } from './types'

const DEFAULT_COLORS = ['#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444']

interface ChartWidgetProps {
  widget: ChatWidget
}

export function ChartWidget({ widget }: ChartWidgetProps) {
  const { colors, isDark } = useTheme()
  
  // Use AI-specified colors or fallback to defaults
  const chartColors = widget.colors?.length ? widget.colors : DEFAULT_COLORS

  if (widget.type !== 'chart' || !widget.data) return null

  const renderChart = () => {
    const chartHeight = 200
    const commonProps = {
      margin: { top: 10, right: 10, left: -10, bottom: 0 }
    }

    switch (widget.chartType) {
      case 'line':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <LineChart data={widget.data} {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={colors.border} opacity={0.4} />
              <XAxis 
                dataKey="name" 
                stroke={colors.textMuted} 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                minTickGap={20}
                padding={{ left: 10, right: 10 }}
              />
              <YAxis 
                stroke={colors.textMuted} 
                fontSize={10} 
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <Tooltip
                cursor={{ stroke: colors.border, strokeWidth: 1, strokeDasharray: '4 4' }}
                contentStyle={{
                  background: isDark ? 'rgba(30, 30, 46, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                  border: `1px solid ${colors.border}`,
                  borderRadius: 12,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  fontSize: 12,
                  padding: '8px 12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={colors.accent}
                strokeWidth={3}
                dot={{ fill: colors.bgCard, stroke: colors.accent, strokeWidth: 2, r: 4 }}
                activeDot={{ fill: colors.accent, stroke: colors.bgCard, strokeWidth: 2, r: 7 }}
                animationDuration={1500}
              />
            </LineChart>
          </ResponsiveContainer>
        )

      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <BarChart data={widget.data} {...commonProps}>
              <XAxis 
                dataKey="name" 
                stroke={colors.textMuted} 
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke={colors.textMuted} 
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: isDark ? '#1e1e2e' : '#fff',
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  fontSize: 12
                }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {widget.data?.map((_, index) => (
                  <Cell key={index} fill={chartColors[index % chartColors.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )

      case 'pie':
      case 'donut':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <PieChart>
              <Pie
                data={widget.data}
                cx="50%"
                cy="50%"
                innerRadius={widget.chartType === 'donut' ? 50 : 0}
                outerRadius={70}
                dataKey="value"
                nameKey="name"
                paddingAngle={2}
              >
                {widget.data?.map((_, index) => (
                  <Cell key={index} fill={chartColors[index % chartColors.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: isDark ? '#1e1e2e' : '#fff',
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  fontSize: 12
                }}
              />
              <Legend 
                wrapperStyle={{ fontSize: 11 }}
                iconType="circle"
                iconSize={8}
              />
            </PieChart>
          </ResponsiveContainer>
        )

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={chartHeight}>
            <AreaChart data={widget.data} {...commonProps}>
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={colors.accent} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={colors.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="name" 
                stroke={colors.textMuted} 
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis 
                stroke={colors.textMuted} 
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: isDark ? '#1e1e2e' : '#fff',
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8,
                  fontSize: 12
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={colors.accent}
                strokeWidth={2}
                fill="url(#colorGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )

      default:
        return null
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      style={{
        background: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
        border: `1px solid ${colors.border}`,
        borderRadius: 12,
        padding: 16,
        overflow: 'hidden'
      }}
    >
      {widget.title && (
        <h4 style={{
          fontSize: 13,
          fontWeight: 600,
          color: colors.textPrimary,
          marginBottom: 12
        }}>
          {widget.title}
        </h4>
      )}
      {renderChart()}
    </motion.div>
  )
}
