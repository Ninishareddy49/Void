import { ResponsiveSankey } from '@nivo/sankey'
import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'

interface SankeyNode {
  id: string
  label: string
  color: string
}

interface SankeyLink {
  source: string
  target: string
  value: number
}

interface SankeyFlowProps {
  nodes: SankeyNode[]
  links: SankeyLink[]
  height?: number
}

interface SankeyNodeWithColor {
  id: string
  nodeColor?: string
  label?: string
  color?: string
  value?: number
}

export function SankeyFlow({ nodes, links, height = 500 }: Readonly<SankeyFlowProps>) {
  const { colors } = useTheme()

  if (!nodes.length || !links.length) {
    return (
      <div style={{
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: colors.textMuted,
        fontSize: '14px'
      }}>
        No transaction data available for this period
      </div>
    )
  }

  // Transform data for Nivo
  const data = {
    nodes: nodes.map(n => ({ 
      id: n.id, 
      nodeColor: n.color,
      label: n.label 
    })),
    links: links.map(l => ({
      source: l.source,
      target: l.target,
      value: l.value
    }))
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      style={{ height, width: '100%' }}
    >
      <ResponsiveSankey
        data={data}
        margin={{ top: 40, right: 160, bottom: 40, left: 160 }}
        align="justify"
        colors={(node) => (node as SankeyNodeWithColor).nodeColor || colors.accent}
        nodeOpacity={1}
        nodeHoverOpacity={1}
        nodeHoverOthersOpacity={0.35}
        nodeThickness={18}
        nodeSpacing={24}
        nodeBorderWidth={0}
        nodeBorderRadius={3}
        linkOpacity={0.5}
        linkHoverOpacity={0.9}
        linkHoverOthersOpacity={0.1}
        linkContract={3}
        enableLinkGradient={true}
        labelPosition="outside"
        labelOrientation="horizontal"
        labelPadding={16}
        labelTextColor={{
          from: 'color',
          modifiers: [['darker', 1]]
        }}
        theme={{
          labels: {
            text: {
              fill: colors.textPrimary,
              fontSize: 12,
              fontWeight: 600
            }
          },
          tooltip: {
            container: {
              background: colors.bgElevated,
              color: colors.textPrimary,
              borderRadius: 8,
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              padding: '12px 16px',
              border: `1px solid ${colors.border}`
            }
          }
        }}
        nodeTooltip={({ node }) => (
          <div style={{
            background: colors.bgElevated,
            padding: '12px 16px',
            borderRadius: 8,
            border: `1px solid ${colors.border}`,
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8,
              marginBottom: 4
            }}>
              <div style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                background: node.color
              }} />
              <span style={{ 
                fontWeight: 600, 
                color: colors.textPrimary,
                fontSize: 14
              }}>
                {(node as SankeyNodeWithColor).label || node.id}
              </span>
            </div>
            <div style={{ 
              fontSize: 20, 
              fontWeight: 700, 
              color: node.color 
            }}>
              ₹{node.value.toLocaleString('en-IN')}
            </div>
          </div>
        )}
        linkTooltip={({ link }) => (
          <div style={{
            background: colors.bgElevated,
            padding: '12px 16px',
            borderRadius: 8,
            border: `1px solid ${colors.border}`,
            boxShadow: '0 4px 20px rgba(0,0,0,0.3)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 8,
              marginBottom: 8,
              fontSize: 13,
              color: colors.textSecondary
            }}>
              <span>{(link.source as SankeyNodeWithColor).label || (link.source as { id: string }).id}</span>
              <span>→</span>
              <span>{(link.target as SankeyNodeWithColor).label || (link.target as { id: string }).id}</span>
            </div>
            <div style={{ 
              fontSize: 18, 
              fontWeight: 700, 
              color: colors.accent 
            }}>
              ₹{link.value.toLocaleString('en-IN')}
            </div>
          </div>
        )}
      />
    </motion.div>
  )
}
