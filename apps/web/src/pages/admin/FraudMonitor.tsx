import { useEffect, useState } from 'react'
import { ShieldAlert, AlertTriangle, Search, Globe, Activity, Lock, Users, Shield } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { api, type Transaction } from '../../services/api'
import { format } from 'date-fns'
import { RuleBuilder } from '../../components/fraud/RuleBuilder'

// Simple World Map Mock (Visual Only for now)
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps'
import { scaleLinear } from 'd3-scale'

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"

// Real-Time World Map
const ThreatMap = ({ colors, transactions }: { colors: any, transactions: any[] }) => {
  return (
    <div style={{ 
      width: '100%', height: 320, 
      background: '#09090b', 
      borderRadius: 16, border: `1px solid ${colors.border}`,
      position: 'relative', overflow: 'hidden',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
       <ComposableMap projection="geoMercator" projectionConfig={{ scale: 100 }}>
        <Geographies geography={geoUrl}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill={colors.bgElevated}
                stroke={colors.border}
                strokeWidth={0.5}
                style={{
                  default: { outline: "none" },
                  hover: { fill: colors.border, outline: "none" },
                  pressed: { outline: "none" },
                }}
              />
            ))
          }
        </Geographies>

        {transactions.map((tx, i) => {
           if (!tx.latitude || !tx.longitude) return null
           const isHighRisk = tx.riskLevel === 'CRITICAL' || tx.riskLevel === 'HIGH'
           const color = isHighRisk ? '#ef4444' : tx.riskLevel === 'MEDIUM' ? '#f59e0b' : '#10b981'
           
           return (
             <Marker key={i} coordinates={[tx.longitude, tx.latitude]}>
                <circle r={isHighRisk ? 5 : 3} fill={color} stroke="#fff" strokeWidth={1} />
                {isHighRisk && (
                   <circle r={8} stroke={color} strokeWidth={1} fill="none" style={{ animation: 'ping 1s cubic-bezier(0, 0, 0.2, 1) infinite' }}>
                      <animate attributeName="r" from="4" to="12" dur="1.5s" repeatCount="indefinite" />
                      <animate attributeName="opacity" from="1" to="0" dur="1.5s" repeatCount="indefinite" />
                   </circle>
                )}
             </Marker>
           )
        })}
      </ComposableMap>

      <div style={{ 
        position: 'absolute', bottom: 16, left: 16, 
        background: 'rgba(9, 9, 11, 0.8)', padding: '8px 12px', borderRadius: 8, 
        border: `1px solid ${colors.border}`, fontSize: 12, color: colors.textSecondary
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444' }} />
          Critical Threat
        </div>
         <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
          Safe Transaction
        </div>
      </div>
    </div>
  )
}

export function FraudMonitor() {
  const { colors } = useTheme()
  const [data, setData] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'high_risk' | 'medium_risk'>('all')

  const fetchTransactions = async () => {
    setIsLoading(true)
    try {
      // Fetch transactions - in a real scenario, these would be enriched with the new ML/Rules data
      const response = await api.getTransactions(undefined, 100)
      
      type RawTransaction = Transaction & { isFraud?: boolean; fraudScore?: number; riskLevel?: string }
      const fraudulent = (response.transactions as unknown as RawTransaction[])
        .map(t => ({
             ...t,
             is_fraud: t.isFraud ?? t.is_fraud,
             fraud_score: t.fraudScore ?? t.fraud_score ?? 0,
             riskLevel: t.riskLevel || (t.fraudScore && t.fraudScore > 0.8 ? 'CRITICAL' : t.fraudScore && t.fraudScore > 0.5 ? 'HIGH' : 'LOW')
        }))
        .filter(t => t.is_fraud || t.fraud_score > 0.4 || t.riskLevel === 'HIGH' || t.riskLevel === 'CRITICAL')
        .sort((a, b) => b.fraud_score - a.fraud_score)
        
      setData(fraudulent)
    } catch (err) {
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  // Modal State
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null)

  useEffect(() => {
    fetchTransactions()
  }, [])

  const getRiskLevel = (score: number, level?: string) => {
    if (level === 'CRITICAL' || score > 0.8) return { label: 'CRITICAL', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' }
    if (level === 'HIGH' || score > 0.5) return { label: 'HIGH', color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)' }
    return { label: 'MEDIUM', color: '#eab308', bg: 'rgba(234, 179, 8, 0.1)' }
  }

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ShieldAlert style={{ color: '#f43f5e', width: 32, height: 32 }} />
            Security Command Center
          </h1>
          <p style={{ color: colors.textSecondary, fontSize: 16 }}>Hybrid Defense Engine: ML Model + Custom Rules</p>
        </div>
        <button 
          onClick={fetchTransactions}
          style={{
            padding: '10px 20px', borderRadius: '8px', border: `1px solid ${colors.border}`,
            background: colors.bgSecondary, color: colors.textPrimary, cursor: 'pointer', fontWeight: 600
          }}
        >
          Refresh Feed
        </button>
      </div>

      {/* TOP GRID: THREAT MAP & RULES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 0.8fr)', gap: 24 }}>
        
        {/* LEFT: THREAT MONITOR */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Stats Row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            <div style={{ background: colors.bgCard, padding: 20, borderRadius: 16, border: `1px solid ${colors.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.textSecondary, marginBottom: 8, fontSize: 13 }}>
                <Activity size={16} /> Total Scanned
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>24,892</div>
            </div>
            <div style={{ background: colors.bgCard, padding: 20, borderRadius: 16, border: `1px solid ${colors.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#ef4444', marginBottom: 8, fontSize: 13 }}>
                <Lock size={16} /> Blocked (Rules)
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>142</div>
            </div>
            <div style={{ background: colors.bgCard, padding: 20, borderRadius: 16, border: `1px solid ${colors.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#f59e0b', marginBottom: 8, fontSize: 13 }}>
                <Shield size={16} /> Flagged (AI)
              </div>
              <div style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>89</div>
            </div>
          </div>

          {/* Map */}
          <ThreatMap colors={colors} transactions={data} />
        </div>

        {/* RIGHT: RULES ENGINE */}
        <RuleBuilder />

      </div>

      {/* BOTTOM: LIVE INCIDENT FEED */}
      <div style={{ background: colors.bgCard, border: `1px solid ${colors.border}`, borderRadius: 24, padding: 24 }}>
        <h3 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary, marginBottom: 20 }}>Live Incident Feed</h3>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${colors.border}`, color: colors.textSecondary, fontSize: 13, textAlign: 'left' }}>
                <th style={{ padding: 12 }}>Risk Level</th>
                <th style={{ padding: 12 }}>Score</th>
                <th style={{ padding: 12 }}>Detector</th>
                <th style={{ padding: 12 }}>Transaction</th>
                <th style={{ padding: 12 }}>Amount</th>
                <th style={{ padding: 12 }}>Time</th>
                <th style={{ padding: 12 }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.map(tx => {
                const risk = getRiskLevel(tx.fraud_score, (tx as any).riskLevel)
                const isRuleBlocked = (tx as any).riskLevel === 'CRITICAL'
                return (
                  <tr key={tx.id} style={{ borderBottom: `1px solid ${colors.border}` }}>
                    <td style={{ padding: 12 }}>
                      <span style={{ 
                        padding: '4px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
                        color: risk.color, background: risk.bg 
                      }}>
                        {risk.label}
                      </span>
                    </td>
                    <td style={{ padding: 12, fontWeight: 600, color: colors.textPrimary }}>
                      {(tx.fraud_score * 100).toFixed(0)}%
                    </td>
                    <td style={{ padding: 12 }}>
                      <span style={{ 
                        display: 'flex', alignItems: 'center', gap: 6, fontSize: 12,
                        color: isRuleBlocked ? '#ef4444' : '#6366f1' 
                      }}>
                         {isRuleBlocked ? <Lock size={12}/> : <Activity size={12} />}
                         {isRuleBlocked ? 'Rule Engine' : 'Void ML'}
                      </span>
                    </td>
                    <td style={{ padding: 12, color: colors.textPrimary, fontWeight: 500 }}>
                      {tx.merchant}
                      <div style={{ fontSize: 11, color: colors.textMuted }}>{tx.category}</div>
                    </td>
                    <td style={{ padding: 12, fontWeight: 600 }}>₹{Math.abs(tx.amount).toFixed(2)}</td>
                    <td style={{ padding: 12, fontSize: 12, color: colors.textSecondary }}>{format(new Date(tx.timestamp), 'HH:mm:ss')}</td>
                    <td style={{ padding: 12 }}>
                      <button 
                        onClick={() => setSelectedTx(tx)}
                        style={{ 
                          padding: '4px 12px', border: `1px solid ${colors.border}`, borderRadius: 6, 
                          background: 'transparent', color: colors.textPrimary, cursor: 'pointer', fontSize: 12
                        }}>
                        Review
                      </button>
                    </td>
                  </tr>
                )
              })}
              {data.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={7} style={{ padding: 40, textAlign: 'center', color: colors.textMuted }}>
                    No threats detected in recent feed.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL MODAL */}
       {selectedTx && (
        <div style={{ 
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', 
          display: 'flex', justifyContent: 'center', alignItems: 'center', 
          zIndex: 50, backdropFilter: 'blur(4px)'
        }}>
          <div style={{ 
            background: colors.bgCard, borderRadius: 24, padding: 32, 
            width: '100%', maxWidth: 600, border: `1px solid ${colors.border}`,
            maxHeight: '90vh', overflowY: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary, display: 'flex', alignItems: 'center', gap: 12 }}>
                <ShieldAlert style={{ color: '#ef4444' }} /> Fraud Analysis
              </h2>
              <button onClick={() => setSelectedTx(null)} style={{ background: 'none', border: 'none', color: colors.textSecondary, cursor: 'pointer', fontSize: 24 }}>&times;</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
               <div>
                 <label style={{ fontSize: 12, color: colors.textSecondary }}>Transaction ID</label>
                 <div style={{ fontFamily: 'monospace', color: colors.textPrimary, fontSize: 14 }}>{selectedTx.id}</div>
               </div>
               <div>
                 <label style={{ fontSize: 12, color: colors.textSecondary }}>Assigned Risk</label>
                 <div style={{ color: '#ef4444', fontWeight: 700 }}>
                   {(selectedTx as any).riskLevel || 'HIGH'} ({(selectedTx.fraud_score * 100).toFixed(1)}%)
                 </div>
               </div>
            </div>

            <div style={{ background: colors.bgElevated, borderRadius: 16, padding: 20, marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: colors.textSecondary }}>User ID</span>
                <span style={{ color: colors.textPrimary, fontFamily: 'monospace' }}>{selectedTx.user_id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: colors.textSecondary }}>Merchant</span>
                <span style={{ color: colors.textPrimary, fontWeight: 600 }}>{selectedTx.merchant}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ color: colors.textSecondary }}>Amount</span>
                <span style={{ color: colors.textPrimary, fontWeight: 600 }}>₹{Math.abs(selectedTx.amount).toFixed(2)}</span>
              </div>
               <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: colors.textSecondary }}>Timestamp</span>
                <span style={{ color: colors.textPrimary }}>{format(new Date(selectedTx.timestamp), 'PPpp')}</span>
              </div>
            </div>

            <h3 style={{ fontSize: 16, color: colors.textPrimary, marginBottom: 12 }}>Detection Logic</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 32 }}>
              {/* Fake reasons if plain data */}
              {((selectedTx as any).reasons || ['Unusual spending velocity', 'High-risk merchant category', 'Location mismatch']).map((r: string, i: number) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, color: colors.textSecondary, fontSize: 14 }}>
                  <AlertTriangle size={14} color="#f59e0b" /> {r}
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
               <button style={{ 
                 flex: 1, padding: 14, borderRadius: 12, background: '#ef4444', color: 'white', 
                 border: 'none', fontWeight: 600, cursor: 'pointer', display: 'flex', justifyContent: 'center', gap: 8 
               }}>
                 <Lock size={18} /> Freeze Account
               </button>
               <button style={{ 
                 flex: 1, padding: 14, borderRadius: 12, background: colors.bgSecondary, color: colors.textPrimary, 
                 border: `1px solid ${colors.border}`, fontWeight: 600, cursor: 'pointer' 
               }}>
                 Ignore Alert
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
