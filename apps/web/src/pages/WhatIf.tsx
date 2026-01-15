import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Clock,
  Sparkles,
  ChevronRight,
  RotateCcw,
  Zap,
  Target,
  ArrowUpRight,
  Calendar
} from 'lucide-react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { useTheme } from '../context/ThemeContext'
import {
  generateProjection,
  presetScenarios,
  formatINR,
  formatIndianNumber,
  type ProjectionResult,
  type WhatIfScenario
} from '../utils/financialCalculations'

// Custom Tooltip Component (defined outside to prevent recreation)
function CustomTooltipContent({ active, payload, colors }: { 
  active?: boolean
  payload?: readonly { payload: ProjectionResult }[]
  colors: { bgElevated: string; border: string; textMuted: string; textSecondary: string; accent: string }
}) {
  if (!active || !payload || !payload.length) return null
  
  const data = payload[0]?.payload as ProjectionResult
  if (!data) return null

  return (
    <div style={{
      background: colors.bgElevated,
      border: `1px solid ${colors.border}`,
      borderRadius: 12,
      padding: 16,
      boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
    }}>
      <div style={{ fontSize: 12, color: colors.textMuted, marginBottom: 8 }}>
        {data.month}/{data.year}
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        <div>
          <div style={{ fontSize: 11, color: colors.textMuted }}>Current Path</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: colors.textSecondary }}>
            {formatINR(data.currentPath)}
          </div>
        </div>
        <div>
          <div style={{ fontSize: 11, color: colors.accent }}>Alternate Path</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: colors.accent }}>
            {formatINR(data.alternatePath)}
          </div>
        </div>
      </div>
      <div style={{
        marginTop: 12,
        paddingTop: 12,
        borderTop: `1px solid ${colors.border}`,
        fontSize: 13,
        color: '#10b981',
        fontWeight: 600
      }}>
        +{formatINR(data.difference)} extra
      </div>
    </div>
  )
}

export default function WhatIf() {
  const { colors } = useTheme()
  
  // User inputs
  const [currentSavings, setCurrentSavings] = useState(50000)
  const [monthlySavings, setMonthlySavings] = useState(10000)
  const [additionalSavings, setAdditionalSavings] = useState(5000)
  const [annualReturn, setAnnualReturn] = useState(12) // 12% default for India
  const [yearsToProject, setYearsToProject] = useState(10)
  const [activeScenario, setActiveScenario] = useState<WhatIfScenario | null>(null)

  // Calculate projection
  const projection = useMemo(() => {
    const extra = activeScenario ? activeScenario.monthlyChange : additionalSavings
    return generateProjection(
      currentSavings,
      monthlySavings,
      extra,
      annualReturn / 100,
      yearsToProject
    )
  }, [currentSavings, monthlySavings, additionalSavings, annualReturn, yearsToProject, activeScenario])

  // Get final values
  const finalCurrent = projection[projection.length - 1]?.currentPath || 0
  const finalAlternate = projection[projection.length - 1]?.alternatePath || 0
  const totalDifference = finalAlternate - finalCurrent
  const percentageGain = finalCurrent > 0 ? ((totalDifference / finalCurrent) * 100) : 0

  const handleScenarioClick = (scenario: WhatIfScenario) => {
    if (activeScenario?.name === scenario.name) {
      setActiveScenario(null)
      setAdditionalSavings(5000) // Reset to default
    } else {
      setActiveScenario(scenario)
      setAdditionalSavings(scenario.monthlyChange)
    }
  }

  const resetToDefaults = () => {
    setCurrentSavings(50000)
    setMonthlySavings(10000)
    setAdditionalSavings(5000)
    setAnnualReturn(12)
    setYearsToProject(10)
    setActiveScenario(null)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: colors.bgPrimary,
      padding: 32
    }}>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 32 }}
      >
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${colors.accent}20, ${colors.accent}40)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <Clock style={{ width: 24, height: 24, color: colors.accent }} />
            </div>
            <div>
              <h1 style={{
                fontSize: 28,
                fontWeight: 700,
                color: colors.textPrimary,
                margin: 0
              }}>
                What-If Time Machine
              </h1>
              <p style={{
                fontSize: 14,
                color: colors.textMuted,
                margin: 0
              }}>
                Explore alternate financial futures
              </p>
            </div>
          </div>

          <button
            onClick={resetToDefaults}
            style={{
              padding: '10px 16px',
              borderRadius: 10,
              border: `1px solid ${colors.border}`,
              background: colors.bgSecondary,
              color: colors.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 13
            }}
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </motion.div>

      {/* Main Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '360px 1fr',
        gap: 24
      }}>
        {/* Left Panel - Controls */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20
          }}
        >
          {/* Your Starting Point */}
          <div style={{
            background: colors.bgSecondary,
            borderRadius: 16,
            padding: 24,
            border: `1px solid ${colors.border}`
          }}>
            <h3 style={{
              fontSize: 14,
              fontWeight: 600,
              color: colors.textMuted,
              marginBottom: 20,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Your Starting Point
            </h3>

            {/* Current Savings */}
            <div style={{ marginBottom: 20 }}>
              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                color: colors.textSecondary,
                marginBottom: 8
              }}>
                <span>Current Savings</span>
                <span style={{ color: colors.accent, fontWeight: 600 }}>
                  {formatINR(currentSavings)}
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={1000000}
                step={10000}
                value={currentSavings}
                onChange={(e) => setCurrentSavings(Number(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: colors.accent,
                  height: 6,
                  borderRadius: 3
                }}
              />
            </div>

            {/* Monthly Savings */}
            <div style={{ marginBottom: 20 }}>
              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                color: colors.textSecondary,
                marginBottom: 8
              }}>
                <span>Monthly Savings (Current)</span>
                <span style={{ color: colors.textSecondary, fontWeight: 600 }}>
                  {formatINR(monthlySavings)}
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={100000}
                step={1000}
                value={monthlySavings}
                onChange={(e) => setMonthlySavings(Number(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: colors.textSecondary,
                  height: 6,
                  borderRadius: 3
                }}
              />
            </div>

            {/* Additional Savings */}
            <div style={{ marginBottom: 20 }}>
              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                color: colors.textSecondary,
                marginBottom: 8
              }}>
                <span>Extra Monthly Savings</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>
                  +{formatINR(additionalSavings)}
                </span>
              </label>
              <input
                type="range"
                min={0}
                max={50000}
                step={500}
                value={additionalSavings}
                onChange={(e) => {
                  setAdditionalSavings(Number(e.target.value))
                  setActiveScenario(null)
                }}
                style={{
                  width: '100%',
                  accentColor: '#10b981',
                  height: 6,
                  borderRadius: 3
                }}
              />
            </div>
          </div>

          {/* Investment Settings */}
          <div style={{
            background: colors.bgSecondary,
            borderRadius: 16,
            padding: 24,
            border: `1px solid ${colors.border}`
          }}>
            <h3 style={{
              fontSize: 14,
              fontWeight: 600,
              color: colors.textMuted,
              marginBottom: 20,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Investment Settings
            </h3>

            {/* Annual Return */}
            <div style={{ marginBottom: 20 }}>
              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                color: colors.textSecondary,
                marginBottom: 8
              }}>
                <span>Expected Annual Return</span>
                <span style={{ color: colors.accent, fontWeight: 600 }}>
                  {annualReturn}%
                </span>
              </label>
              <input
                type="range"
                min={4}
                max={20}
                step={0.5}
                value={annualReturn}
                onChange={(e) => setAnnualReturn(Number(e.target.value))}
                style={{
                  width: '100%',
                  accentColor: colors.accent,
                  height: 6,
                  borderRadius: 3
                }}
              />
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 10,
                color: colors.textMuted,
                marginTop: 4
              }}>
                <span>FD (4%)</span>
                <span>Index (12%)</span>
                <span>Equity (20%)</span>
              </div>
            </div>

            {/* Years */}
            <div>
              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                color: colors.textSecondary,
                marginBottom: 8
              }}>
                <span>Projection Period</span>
                <span style={{ color: colors.accent, fontWeight: 600 }}>
                  {yearsToProject} years
                </span>
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                {[5, 10, 15, 20, 30].map(year => (
                  <button
                    key={year}
                    onClick={() => setYearsToProject(year)}
                    style={{
                      flex: 1,
                      padding: '10px 0',
                      borderRadius: 8,
                      border: yearsToProject === year
                        ? `2px solid ${colors.accent}`
                        : `1px solid ${colors.border}`,
                      background: yearsToProject === year
                        ? `${colors.accent}20`
                        : 'transparent',
                      color: yearsToProject === year
                        ? colors.accent
                        : colors.textSecondary,
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: 'pointer'
                    }}
                  >
                    {year}y
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Scenarios */}
          <div style={{
            background: colors.bgSecondary,
            borderRadius: 16,
            padding: 24,
            border: `1px solid ${colors.border}`
          }}>
            <h3 style={{
              fontSize: 14,
              fontWeight: 600,
              color: colors.textMuted,
              marginBottom: 16,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}>
              <Zap size={16} />
              Quick Scenarios
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {presetScenarios.map(scenario => (
                <button
                  key={scenario.name}
                  onClick={() => handleScenarioClick(scenario)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '12px 16px',
                    borderRadius: 10,
                    border: activeScenario?.name === scenario.name
                      ? `2px solid ${colors.accent}`
                      : `1px solid ${colors.border}`,
                    background: activeScenario?.name === scenario.name
                      ? `${colors.accent}15`
                      : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s'
                  }}
                >
                  <span style={{ fontSize: 20 }}>{scenario.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontSize: 13,
                      fontWeight: 600,
                      color: activeScenario?.name === scenario.name
                        ? colors.accent
                        : colors.textPrimary
                    }}>
                      {scenario.name}
                    </div>
                    <div style={{ fontSize: 11, color: colors.textMuted }}>
                      +{formatINR(scenario.monthlyChange)}/month
                    </div>
                  </div>
                  <ChevronRight
                    size={16}
                    style={{
                      color: activeScenario?.name === scenario.name
                        ? colors.accent
                        : colors.textMuted
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right Panel - Visualization */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 24
          }}
        >
          {/* Impact Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16
          }}>
            {/* Current Path */}
            <div style={{
              background: colors.bgSecondary,
              borderRadius: 16,
              padding: 24,
              border: `1px solid ${colors.border}`
            }}>
              <div style={{
                fontSize: 12,
                color: colors.textMuted,
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}>
                <Calendar size={14} />
                In {yearsToProject} years (Current)
              </div>
              <div style={{
                fontSize: 28,
                fontWeight: 700,
                color: colors.textSecondary
              }}>
                {formatIndianNumber(finalCurrent)}
              </div>
            </div>

            {/* Alternate Path */}
            <div style={{
              background: `linear-gradient(135deg, ${colors.accent}15, ${colors.bgSecondary})`,
              borderRadius: 16,
              padding: 24,
              border: `1px solid ${colors.accent}40`
            }}>
              <div style={{
                fontSize: 12,
                color: colors.accent,
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}>
                <Target size={14} />
                In {yearsToProject} years (What-If)
              </div>
              <div style={{
                fontSize: 28,
                fontWeight: 700,
                color: colors.accent
              }}>
                {formatIndianNumber(finalAlternate)}
              </div>
            </div>

            {/* Difference */}
            <div style={{
              background: 'linear-gradient(135deg, #10b98115, transparent)',
              borderRadius: 16,
              padding: 24,
              border: '1px solid #10b98140'
            }}>
              <div style={{
                fontSize: 12,
                color: '#10b981',
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}>
                <ArrowUpRight size={14} />
                Extra Wealth Built
              </div>
              <div style={{
                fontSize: 28,
                fontWeight: 700,
                color: '#10b981'
              }}>
                +{formatIndianNumber(totalDifference)}
              </div>
              <div style={{
                fontSize: 12,
                color: '#10b981',
                marginTop: 4
              }}>
                {percentageGain.toFixed(1)}% more
              </div>
            </div>
          </div>

          {/* Chart */}
          <div style={{
            background: colors.bgSecondary,
            borderRadius: 20,
            padding: 32,
            border: `1px solid ${colors.border}`,
            flex: 1,
            minHeight: 400
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 24
            }}>
              <div>
                <h2 style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: colors.textPrimary,
                  margin: 0,
                  marginBottom: 4
                }}>
                  Wealth Projection
                </h2>
                <p style={{
                  fontSize: 13,
                  color: colors.textMuted,
                  margin: 0
                }}>
                  {activeScenario
                    ? `Scenario: ${activeScenario.name}`
                    : `+${formatINR(additionalSavings)}/month extra savings`}
                </p>
              </div>

              {/* Legend */}
              <div style={{ display: 'flex', gap: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 24,
                    height: 3,
                    borderRadius: 2,
                    background: colors.textSecondary
                  }} />
                  <span style={{ fontSize: 12, color: colors.textSecondary }}>
                    Current Path
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 24,
                    height: 3,
                    borderRadius: 2,
                    background: colors.accent
                  }} />
                  <span style={{ fontSize: 12, color: colors.accent }}>
                    What-If Path
                  </span>
                </div>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={350}>
              <AreaChart
                data={projection}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.textSecondary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={colors.textSecondary} stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="alternateGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={colors.accent} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={colors.accent} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="year"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                  tickFormatter={(value, index) => {
                    // Show only unique years
                    const data = projection[index]
                    if (data && data.month === 1) return value
                    return ''
                  }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: colors.textMuted, fontSize: 11 }}
                  tickFormatter={(value) => formatIndianNumber(value)}
                  width={80}
                />
                <Tooltip 
                  content={({ active, payload }) => (
                    <CustomTooltipContent active={active} payload={payload} colors={colors} />
                  )} 
                />
                <Area
                  type="monotone"
                  dataKey="currentPath"
                  stroke={colors.textSecondary}
                  strokeWidth={2}
                  fill="url(#currentGradient)"
                  strokeDasharray="5 5"
                />
                <Area
                  type="monotone"
                  dataKey="alternatePath"
                  stroke={colors.accent}
                  strokeWidth={3}
                  fill="url(#alternateGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Insight Card */}
          <motion.div
            key={additionalSavings}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              background: `linear-gradient(135deg, ${colors.accent}10, ${colors.bgSecondary})`,
              borderRadius: 16,
              padding: 24,
              border: `1px solid ${colors.accent}30`,
              display: 'flex',
              alignItems: 'center',
              gap: 16
            }}
          >
            <div style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: `${colors.accent}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Sparkles style={{ width: 24, height: 24, color: colors.accent }} />
            </div>
            <div>
              <div style={{
                fontSize: 14,
                fontWeight: 600,
                color: colors.textPrimary,
                marginBottom: 4
              }}>
                💡 Key Insight
              </div>
              <div style={{
                fontSize: 13,
                color: colors.textSecondary,
                lineHeight: 1.5
              }}>
                By saving just <strong style={{ color: '#10b981' }}>{formatINR(additionalSavings)}</strong> more
                each month, you could have an extra <strong style={{ color: colors.accent }}>{formatIndianNumber(totalDifference)}</strong> in {yearsToProject} years.
                That's the power of compound interest!
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
