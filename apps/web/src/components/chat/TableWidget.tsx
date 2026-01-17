import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import type { ChatWidget } from './types'

interface TableWidgetProps {
  widget: ChatWidget
}

export function TableWidget({ widget }: TableWidgetProps) {
  const { colors, isDark } = useTheme()

  if (widget.type !== 'table' || !widget.headers || !widget.rows) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)',
        border: `1px solid ${colors.border}`,
        borderRadius: 12,
        overflow: 'hidden'
      }}
    >
      {widget.title && (
        <div style={{
          padding: '12px 16px',
          borderBottom: `1px solid ${colors.border}`,
          fontWeight: 600,
          fontSize: 14,
          color: colors.textPrimary
        }}>
          {widget.title}
        </div>
      )}
      
      <div style={{ overflowX: 'auto' }}>
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse',
          fontSize: 13
        }}>
          <thead>
            <tr style={{ background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }}>
              {widget.headers.map((header, i) => (
                <th key={i} style={{
                  padding: '10px 16px',
                  textAlign: 'left',
                  fontWeight: 600,
                  color: colors.textPrimary,
                  borderBottom: `2px solid ${colors.border}`,
                  whiteSpace: 'nowrap'
                }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {widget.rows.map((row, rowIndex) => (
              <tr 
                key={rowIndex}
                style={{
                  background: rowIndex % 2 === 0 ? 'transparent' : isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'
                }}
              >
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} style={{
                    padding: '10px 16px',
                    color: colors.textSecondary,
                    borderBottom: `1px solid ${colors.border}`,
                    whiteSpace: 'nowrap'
                  }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {widget.footer && (
        <div style={{
          padding: '10px 16px',
          borderTop: `1px solid ${colors.border}`,
          fontSize: 12,
          color: colors.textMuted,
          fontStyle: 'italic'
        }}>
          {widget.footer}
        </div>
      )}
    </motion.div>
  )
}
