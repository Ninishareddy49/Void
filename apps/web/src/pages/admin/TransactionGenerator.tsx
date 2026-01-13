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
  
  // New States
  const [mode, setMode] = useState<'bulk' | 'single'>('bulk')
  
  // Single Transaction Form State
  const [singleTx, setSingleTx] = useState({
    userId: user?.id || '',
    amount: 50000,
    merchant: 'Suspicious Vendor Inc.',
    category: 'Electronics',
    type: 'DEBIT'
  })

  // Handlers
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
      })
      setStatus({ type: 'success', message: 'Transactions generated successfully!' })
    } catch (err) {
      setStatus({ type: 'error', message: err instanceof Error ? err.message : 'Failed to generate' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setStatus(null)

    try {
      const res = await api.createTransaction({
        user_id: singleTx.userId, // Matches Backend field expected? Usually camelCase in JS client, backend maps it? 
        // Checking backend route: 'userId' (camelCase) is expected in body
        userId: singleTx.userId, 
        amount: Number(singleTx.amount),
        merchant: singleTx.merchant,
        category: singleTx.category,
        type: singleTx.type as 'DEBIT' | 'CREDIT',
        // Backend expects 'description'
        description: 'Admin Test Transaction'
      })
      
      // Backend returns { transaction, fraudScore, isFraud }
      if (res.isFraud) {
        setStatus({ type: 'success', message: 'Fraud Detected! Email Alert Sent. 🚨' })
      } else {
        setStatus({ type: 'error', message: 'Transaction created, but NOT flagged as fraud.' })
      }
    } catch (err) {
      console.error(err)
      setStatus({ type: 'error', message: 'Failed to inject transaction' })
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
        <p style={{ color: colors.textSecondary }}>Simulate user activity and test fraud detection systems.</p>
      </div>

       {/* Tabs */}
       <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
        <button
          onClick={() => setMode('bulk')}
          style={{
            padding: '10px 20px',
            borderRadius: '12px',
            background: mode === 'bulk' ? colors.accent : colors.bgElevated,
            color: mode === 'bulk' ? '#fff' : colors.textSecondary,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600
          }}
        >
          Bulk Generator
        </button>
        <button
           onClick={() => setMode('single')}
           style={{
            padding: '10px 20px',
            borderRadius: '12px',
            background: mode === 'single' ? '#f43f5e' : colors.bgElevated,
            color: mode === 'single' ? '#fff' : colors.textSecondary,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600
          }}
        >
          Single Fraud Test
        </button>
      </div>

      <motion.div
        key={mode}
        initial={{ opacity: 0, k: 20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          background: colors.glassOverlay,
          border: `1px solid ${colors.border}`,
          borderRadius: '24px',
          padding: '32px',
        }}
      >
        {mode === 'bulk' ? (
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
        ) : (
          <form onSubmit={handleSingleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
             <div style={{ padding: '16px', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid #f43f5e', borderRadius: '12px', color: '#f43f5e', fontSize: '14px' }}>
              <strong>Caution:</strong> This will instantly inject a transaction and trigger fraud detection logic.
            </div>

             {/* User ID */}
             <div>
              <label style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>Target User ID</label>
              <input
                value={singleTx.userId}
                onChange={(e) => setSingleTx({...singleTx, userId: e.target.value})}
                style={{ width: '100%', padding: '12px', background: colors.bgSecondary, border: `1px solid ${colors.border}`, borderRadius: '12px', color: colors.textPrimary, outline: 'none' }}
              />
            </div>

             {/* Amount */}
             <div>
              <label style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>Amount (₹)</label>
              <input
                type="number"
                value={singleTx.amount}
                onChange={(e) => setSingleTx({...singleTx, amount: Number(e.target.value)})}
                style={{ width: '100%', padding: '12px', background: colors.bgSecondary, border: `1px solid ${colors.border}`, borderRadius: '12px', color: colors.textPrimary, outline: 'none' }}
              />
            </div>

            {/* Merchant */}
             <div>
              <label style={{ display: 'block', marginBottom: '8px', color: colors.textSecondary, fontSize: '14px', fontWeight: 500 }}>Merchant Name</label>
              <input
                value={singleTx.merchant}
                onChange={(e) => setSingleTx({...singleTx, merchant: e.target.value})}
                style={{ width: '100%', padding: '12px', background: colors.bgSecondary, border: `1px solid ${colors.border}`, borderRadius: '12px', color: colors.textPrimary, outline: 'none' }}
              />
            </div>

             {/* Status Message */}
             {mode === 'single' && status && (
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
                   Injecting...
                 </>
               ) : (
                 <>
                   Inject Fraud Transaction
                   <Zap size={20} />
                 </>
               )}
             </button>
          </form>
        )}
      </motion.div>
    </div>
  )
}
