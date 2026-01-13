import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Receipt, Calendar, TrendingUp, RefreshCw, Loader2, CheckCircle, Plus, Trash2, Edit2, X } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

interface Subscription {
  id: string
  name: string
  amount: number
  frequency: string
  category: string
  nextBillingDate: string
  isActive: boolean
}

interface Stats {
  total: number
  active: number
  monthlyTotal: number
  yearlyTotal: number
  byCategory: Record<string, number>
}

const FREQUENCY_LABELS: Record<string, string> = {
  WEEKLY: 'Weekly',
  BIWEEKLY: 'Bi-weekly',
  MONTHLY: 'Monthly',
  QUARTERLY: 'Quarterly',
  YEARLY: 'Yearly'
}

const CATEGORY_COLORS: Record<string, string> = {
  Entertainment: '#8b5cf6',
  Productivity: '#3b82f6',
  Music: '#ec4899',
  Cloud: '#06b6d4',
  Fitness: '#10b981',
  News: '#f59e0b',
  Other: '#6b7280'
}

export default function Subscriptions() {
  const { colors, theme } = useTheme()
  const { user } = useAuth()
  const isDark = theme === 'dark'

  const [loading, setLoading] = useState(true)
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingSub, setEditingSub] = useState<Subscription | null>(null)
  const [formData, setFormData] = useState({
    name: '', amount: '', frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date().toISOString().split('T')[0]
  })

  const fetchData = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    try {
      const data = await api.getSubscriptions(user.id)
      setSubscriptions(data.subscriptions || [])
      setStats(data.stats || null)
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err)
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user?.id) return

    try {
      if (editingSub) {
        await api.updateSubscription(editingSub.id, { ...formData, amount: Number(formData.amount) })
      } else {
        await api.createSubscription({ ...formData, userId: user.id, amount: Number(formData.amount) })
      }
      setIsModalOpen(false)
      setEditingSub(null)
      fetchData()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this subscription?')) {
      await api.deleteSubscription(id)
      fetchData()
    }
  }

  const openModal = (sub?: Subscription) => {
    if (sub) {
      setEditingSub(sub)
      setFormData({
        name: sub.name,
        amount: String(sub.amount),
        frequency: sub.frequency,
        category: sub.category,
        nextBillingDate: new Date(sub.nextBillingDate).toISOString().split('T')[0]
      })
    } else {
      setEditingSub(null)
      setFormData({ name: '', amount: '', frequency: 'MONTHLY', category: 'Entertainment', nextBillingDate: new Date().toISOString().split('T')[0] })
    }
    setIsModalOpen(true)
  }

  const getDaysRemaining = (dateStr: string) => {
    const diff = new Date(dateStr).getTime() - Date.now()
    return Math.ceil(diff / (1000 * 60 * 60 * 24))
  }

  const cardStyle: React.CSSProperties = {
    background: colors.bgCard,
    border: `1px solid ${colors.border}`,
    borderRadius: 16,
    padding: 24,
    backdropFilter: 'blur(10px)'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ padding: 32, maxWidth: 1600, margin: '0 auto' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 32, fontWeight: 700, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            Subscriptions <Receipt size={32} color={colors.accent} />
          </h1>
          <p style={{ color: colors.textMuted, fontSize: 16 }}>Track and optimize your recurring expenses</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={fetchData}
            style={{
              padding: '10px 16px', background: 'transparent',
              border: `1px solid ${colors.border}`, borderRadius: 10,
              color: colors.textSecondary, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
            }}
          >
            <RefreshCw size={18} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            onClick={() => openModal()}
            style={{
              padding: '10px 20px', background: colors.accent,
              border: 'none', borderRadius: 10,
              color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
              fontWeight: 600, boxShadow: `0 4px 12px ${colors.accent}40`
            }}
          >
            <Plus size={20} /> Add New
          </button>
        </div>
      </div>

      {loading && !subscriptions.length ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
          <Loader2 size={40} className="animate-spin" style={{ color: colors.accent }} />
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: 24 }}>
          
          {/* Main Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            
            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
               <div style={{ ...cardStyle, background: `linear-gradient(135deg, ${colors.bgCard} 0%, ${colors.bgElevated} 100%)` }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.textMuted, marginBottom: 8 }}>
                   <Calendar size={16} /> Monthly Cost
                 </div>
                 <div style={{ fontSize: 32, fontWeight: 700, color: colors.textPrimary }}>
                   ₹{(stats?.monthlyTotal || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                 </div>
               </div>
               <div style={{ ...cardStyle }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.textMuted, marginBottom: 8 }}>
                   <TrendingUp size={16} /> Yearly Projection
                 </div>
                 <div style={{ fontSize: 32, fontWeight: 700, color: colors.accent }}>
                   ₹{(stats?.yearlyTotal || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                 </div>
               </div>
               <div style={{ ...cardStyle }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.textMuted, marginBottom: 8 }}>
                   <CheckCircle size={16} /> Active Services
                 </div>
                 <div style={{ fontSize: 32, fontWeight: 700, color: colors.textPrimary }}>
                   {stats?.active || 0}
                 </div>
               </div>
            </div>

            {/* List */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: colors.textPrimary, marginBottom: 20 }}>All Subscriptions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {subscriptions.map((sub) => {
                  const daysLeft = getDaysRemaining(sub.nextBillingDate)
                  return (
                    <motion.div 
                      key={sub.id} 
                      whileHover={{ scale: 1.01 }}
                      style={{ 
                        display: 'flex', alignItems: 'center', gap: 20, 
                        padding: 16, borderRadius: 12, 
                        background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                        border: `1px solid ${colors.border}`
                      }}
                    >
                      <div style={{ 
                        width: 48, height: 48, borderRadius: 12, 
                        background: CATEGORY_COLORS[sub.category] || colors.accent,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'white', fontSize: 18, fontWeight: 700, boxShadow: '0 4px 10px rgba(0,0,0,0.2)'
                      }}>
                        {sub.name[0]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                           <h4 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>{sub.name}</h4>
                           {!sub.isActive && <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: '#ef444420', color: '#ef4444' }}>Paused</span>}
                        </div>
                        <div style={{ fontSize: 13, color: colors.textMuted, marginTop: 4 }}>
                          {sub.category} • {FREQUENCY_LABELS[sub.frequency]}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', minWidth: 100 }}>
                        <div style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary }}>₹{sub.amount}</div>
                        <div style={{ fontSize: 12, color: daysLeft <= 3 ? '#ef4444' : colors.textMuted, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
                          {daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Due Today' : `${daysLeft} days left`}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => openModal(sub)} style={{ padding: 8, borderRadius: 8, border: 'none', background: 'transparent', color: colors.textSecondary, cursor: 'pointer' }}>
                          <Edit2 size={16} />
                        </button>
                        <button onClick={() => handleDelete(sub.id)} style={{ padding: 8, borderRadius: 8, border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </div>

          </div>

          {/* Right Sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Charts */}
            <div style={cardStyle}>
              <h3 style={{ fontSize: 18, fontWeight: 600, color: colors.textPrimary, marginBottom: 20 }}>Spending by Category</h3>
              <div style={{ height: 250 }}>
                {stats && (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={Object.entries(stats.byCategory).map(([name, value]) => ({ name, value }))}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {Object.keys(stats.byCategory).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry] || colors.accent} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 8 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div style={{ marginTop: 16, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {stats && Object.keys(stats.byCategory).map(cat => (
                  <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: colors.textSecondary }}>
                    <div style={{ width: 8, height: 8, borderRadius: 2, background: CATEGORY_COLORS[cat] || colors.accent }} />
                    {cat}
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Simplified Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, width: 500, borderRadius: 24, padding: 32, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>{editingSub ? 'Edit Subscription' : 'New Subscription'}</h2>
                <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: colors.textSecondary, cursor: 'pointer' }}>
                   <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                   <label style={{ display: 'block', fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>Service Name</label>
                   <input 
                     required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                     placeholder="e.g. Netflix"
                     style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: colors.bgElevated, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 16 }}
                   />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>Amount (₹)</label>
                    <input 
                      required type="number" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})}
                      placeholder="0.00"
                      style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: colors.bgElevated, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 16 }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>Frequency</label>
                    <select 
                      value={formData.frequency} onChange={e => setFormData({...formData, frequency: e.target.value})}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: colors.bgElevated, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 16 }}
                    >
                      {Object.entries(FREQUENCY_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>Category</label>
                    <select 
                      value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: colors.bgElevated, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 16 }}
                    >
                      {Object.keys(CATEGORY_COLORS).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 13, color: colors.textSecondary, marginBottom: 8 }}>Next Billing</label>
                    <input 
                      type="date" required value={formData.nextBillingDate} onChange={e => setFormData({...formData, nextBillingDate: e.target.value})}
                      style={{ width: '100%', padding: '12px 16px', borderRadius: 12, background: colors.bgElevated, border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: 16 }}
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  style={{ 
                    marginTop: 16, padding: 16, borderRadius: 12, background: colors.accent, border: 'none', 
                    color: 'white', fontWeight: 700, fontSize: 16, cursor: 'pointer', boxShadow: `0 4px 12px ${colors.accent}40`
                  }}
                >
                  {editingSub ? 'Update Subscription' : 'Add Subscription'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
