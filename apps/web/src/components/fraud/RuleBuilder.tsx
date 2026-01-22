import { useState, useEffect } from 'react'
import { Shield, Zap, Lock, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import api from '../../services/api'
import type { LucideIcon } from 'lucide-react'

interface FraudRule {
  id: string
  name: string
  userId: string
}

// We reuse the filename RuleBuilder.tsx but this is now "Defense Strategy"
export function RuleBuilder() {
  const { colors } = useTheme()
  const { user } = useAuth()
  
  const [velocityEnabled, setVelocityEnabled] = useState(false)
  const [highValueEnabled, setHighValueEnabled] = useState(false)
  const [newMerchantEnabled, setNewMerchantEnabled] = useState(false)
  const [loading, setLoading] = useState<string | null>(null) // 'velocity' | 'high_value' | ...

  const fetchRules = async () => {
    if (!user?.id) return
    try {
      const data = await api.getFraudRules(user.id)
      // Check for system rules
      setVelocityEnabled(data.some((r: FraudRule) => r.name === '_SYSTEM_VELOCITY_CHECK'))
      setHighValueEnabled(data.some((r: FraudRule) => r.name === '_SYSTEM_HIGH_VALUE'))
      setNewMerchantEnabled(data.some((r: FraudRule) => r.name === '_SYSTEM_NEW_MERCHANT'))
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    fetchRules()
  }, [user?.id])

  const toggleRule = async (type: 'velocity' | 'high_value' | 'new_merchant') => {
    if (!user?.id) return
    setLoading(type)

    const isEnabled = 
      type === 'velocity' ? velocityEnabled :
      type === 'high_value' ? highValueEnabled :
      newMerchantEnabled

    const name = 
      type === 'velocity' ? '_SYSTEM_VELOCITY_CHECK' :
      type === 'high_value' ? '_SYSTEM_HIGH_VALUE' :
      '_SYSTEM_NEW_MERCHANT'

    try {
      if (isEnabled) {
        // Disable -> Delete Rule
        await api.deleteFraudRuleByName(user.id, name)
        if (type === 'velocity') setVelocityEnabled(false)
        if (type === 'high_value') setHighValueEnabled(false)
        if (type === 'new_merchant') setNewMerchantEnabled(false)
      } else {
        // Enable -> Create Rule
        const condition = 
          type === 'velocity' ? { field: 'velocity', operator: 'gt', value: 5 } : // > 5 txns/hr
          type === 'high_value' ? { field: 'amount', operator: 'gt', value: 2000 } : // > $2000
          { field: 'isNewMerchant', operator: 'eq', value: true }

        await api.createFraudRule({
          userId: user.id,
          name,
          condition,
          action: 'FLAG' // Default to FLAG for safety
        })

        if (type === 'velocity') setVelocityEnabled(true)
        if (type === 'high_value') setHighValueEnabled(true)
        if (type === 'new_merchant') setNewMerchantEnabled(true)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(null)
    }
  }

  const DefenseModule = ({ 
    title, description, icon: Icon, active, type, color 
  }: { 
    title: string, description: string, icon: LucideIcon, active: boolean, type: 'velocity' | 'high_value' | 'new_merchant', color: string 
  }) => (
    <div style={{ 
      background: active ? `${color}10` : colors.bgPrimary, 
      border: `1px solid ${active ? color : colors.border}`,
      borderRadius: 12, padding: 16,
      display: 'flex', alignItems: 'center', gap: 16,
      transition: 'all 0.2s ease'
    }}>
      <div style={{ 
        width: 40, height: 40, borderRadius: 10, 
        background: active ? color : colors.bgSecondary, 
        color: active ? 'white' : colors.textSecondary,
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        <Icon size={20} />
      </div>
      
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, color: colors.textPrimary, fontSize: 14 }}>{title}</div>
        <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{description}</div>
      </div>

      <button 
        onClick={() => toggleRule(type)}
        disabled={loading === type}
        style={{
          width: 44, height: 24, borderRadius: 12,
          background: active ? color : colors.bgSecondary,
          border: 'none', position: 'relative', cursor: 'pointer',
          transition: 'background 0.2s'
        }}
      >
        <motion.div 
          initial={false}
          animate={{ x: active ? 20 : 2 }}
          style={{ 
            width: 20, height: 20, borderRadius: '50%', 
            background: 'white', position: 'absolute', top: 2,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}
        />
      </button>
    </div>
  )

  return (
    <div style={{ 
      background: colors.bgCard, 
      border: `1px solid ${colors.border}`, 
      borderRadius: 16, 
      padding: 24,
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
      height: 'fit-content'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ padding: 10, borderRadius: 8, background: colors.accent + '20', color: colors.accent }}>
          <Shield size={20} />
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: 18, color: colors.textPrimary }}>Active Defense Strategy</h3>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: colors.textSecondary }}>Configure automated protection layers</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <DefenseModule 
          title="Velocity Breaker" 
          description="Flag > 5 transactions in 1 hour" 
          icon={Zap} 
          active={velocityEnabled} 
          type="velocity"
          color="#8b5cf6"
        />
        
        <DefenseModule 
          title="High Value Shield" 
          description="Flag transactions over ₹2,000" 
          icon={Lock} 
          active={highValueEnabled} 
          type="high_value"
          color="#f43f5e"
        />

        <DefenseModule 
          title="New Merchant Guard" 
          description="Flag unknown merchants" 
          icon={AlertTriangle} 
          active={newMerchantEnabled} 
          type="new_merchant"
          color="#f59e0b"
        />
      </div>

      <div style={{ 
        padding: 12, borderRadius: 8, background: colors.bgElevated, 
        border: `1px dashed ${colors.border}`, display: 'flex', gap: 12
      }}>
        <div style={{ minWidth: 20, paddingTop: 2 }}>
            <CheckCircle2 size={16} color={colors.accent} />
        </div>
        <div style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 1.5 }}>
          <strong>System Status:</strong> Smart Defense is active. Security rules are applied automatically alongside the ML model.
        </div>
      </div>
    </div>
  )
}
