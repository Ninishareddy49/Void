import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { api } from '../../services/api'
import { useAuth } from '../../context/AuthContext'

export function TransactionGenerator() {
  const { colors } = useTheme()
  const { user } = useAuth()
  
  const [formData, setFormData] = useState({
    userId: user?.id || '',
    days: 30,
    transactionsPerDay: 5,
    fraudRate: 0.05,
    spendingProfile: 'moderate',
    incomeLevel: 'medium'
  })
  
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setStatus(null)

    try {
      await api.generateTransactions({
        user_id: formData.userId,
        days: Number(formData.days),
        transactions_per_day: Number(formData.transactionsPerDay),
        fraud_rate: Number(formData.fraudRate),
        // spending_profile: formData.spendingProfile, // Add these if backend supports it
        // income_level: formData.incomeLevel
      })
      setStatus({ type: 'success', message: 'Transactions generated successfully!' })
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Failed to generate' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Zap style={{ color: '#f43f5e' }} />
          Transaction Generator
        </h1>
        <p style={{ color: colors.textSecondary }}>Simulate user activity and generate financial data for testing.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, k: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: colors.glassOverlay,
          border: `1px solid ${colors.border}`,
          borderRadius: '24px',
          padding: '32px',
        }}
      >
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* User ID */}
          <div>
            <label htmlFor="userId" style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>Target User ID</label>
            <input
              id="userId"
              type="text"
              name="userId"
              value={formData.userId}
              onChange={handleChange}
              placeholder="Enter User ID..."
              style={{
                width: '100%',
                padding: '12px 16px',
                background: colors.bgSecondary,
                border: `1px solid ${colors.border}`,
                borderRadius: '12px',
                color: colors.textPrimary,
                outline: 'none'
              }}
            />
            <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '6px' }}>
              Defaults to current user. Enter "all" to generate for all users (if supported).
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Days */}
            <div>
              <label htmlFor="days" style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>History (Days)</label>
              <input
                id="days"
                type="number"
                name="days"
                value={formData.days}
                onChange={handleChange}
                min="1"
                max="365"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '12px',
                  color: colors.textPrimary,
                  outline: 'none'
                }}
              />
            </div>

            {/* Tx Per Day */}
            <div>
              <label htmlFor="transactionsPerDay" style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>Daily Transactions</label>
              <input
                id="transactionsPerDay"
                type="number"
                name="transactionsPerDay"
                value={formData.transactionsPerDay}
                onChange={handleChange}
                min="1"
                max="50"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '12px',
                  color: colors.textPrimary,
                  outline: 'none'
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Fraud Rate */}
            <div>
              <label htmlFor="fraudRate" style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>Fraud Rate (0-1)</label>
              <input
                id="fraudRate"
                type="number"
                name="fraudRate"
                value={formData.fraudRate}
                onChange={handleChange}
                min="0"
                max="1"
                step="0.01"
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '12px',
                  color: colors.textPrimary,
                  outline: 'none'
                }}
              />
            </div>

            {/* Spending Profile */}
            <div>
              <label htmlFor="spendingProfile" style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>Spending Profile</label>
              <select
                id="spendingProfile"
                name="spendingProfile"
                value={formData.spendingProfile}
                onChange={handleChange}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  background: colors.bgSecondary,
                  border: `1px solid ${colors.border}`,
                  borderRadius: '12px',
                  color: colors.textPrimary,
                  outline: 'none'
                }}
              >
                <option value="frugal">Frugal (Conservative)</option>
                <option value="moderate">Moderate (Normal)</option>
                <option value="lavish">Lavish (High Spend)</option>
                <option value="irregular">Irregular (Random)</option>
              </select>
            </div>
          </div>

          {/* Status Message */}
          {status && (
            <div style={{
              padding: '16px',
              borderRadius: '12px',
              background: status.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
              border: `1px solid ${status.type === 'success' ? '#10b981' : '#f43f5e'}`,
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: status.type === 'success' ? '#10b981' : '#f43f5e'
            }}>
              {status.type === 'success' ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
              <span>{status.message}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            style={{
              marginTop: '16px',
              padding: '16px',
              background: isLoading ? colors.textMuted : 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: 600,
              cursor: isLoading ? 'wait' : 'pointer',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 4px 12px rgba(244, 63, 94, 0.3)'
            }}
          >
            {isLoading ? (
              <>
                <RefreshCw className="animate-spin" size={20} />
                Generating...
              </>
            ) : (
              <>
                Generate Transactions
                <Zap size={20} />
              </>
            )}
          </button>

        </form>
      </motion.div>
    </div>
  )
}
