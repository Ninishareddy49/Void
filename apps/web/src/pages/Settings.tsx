import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Palette, 
  Shield, 
  Database, 
  Moon, 
  Sun, 
  Check, 
  Save, 
  LogOut, 
  Download, 
  Trash2, 
  Lock, 
  Smartphone
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'

const TABS = [
  { id: 'general', label: 'General', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'data', label: 'Data & Privacy', icon: Database },
]

const ACCENT_COLORS = [
  { id: '#0096FF', name: 'Electric Blue' },
  { id: '#10b981', name: 'Emerald Green' },
  { id: '#8b5cf6', name: 'Violet' },
  { id: '#f43f5e', name: 'Rose' },
  { id: '#f59e0b', name: 'Amber' },
  { id: '#ec4899', name: 'Pink' },
]

export default function Settings() {
  const { colors, theme, toggleTheme, accentColor, setAccentColor } = useTheme()
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('general')
  const [isSaving, setIsSaving] = useState(false)
  const [showSaveMessage, setShowSaveMessage] = useState(false)

  // Mock Form State
  const [profile, setProfile] = useState({
    name: user?.name || 'User',
    email: user?.email || 'user@example.com',
    bio: 'Crypto enthusiast & financial planner.'
  })

  // Clip Paths for Chamfered Edges
  const chamferMd = { clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)' }
  const chamferSm = { clipPath: 'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)' }

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setShowSaveMessage(true)
      setTimeout(() => setShowSaveMessage(false), 3000)
    }, 1200)
  }

  const handleExport = () => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ user, profile, theme, accentColor }, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", "visnova_data_export.json");
      document.body.appendChild(downloadAnchorNode); // required for firefox
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '24px' }}>Profile Settings</h2>
            
            <div style={{ display: 'flex', gap: '32px', alignItems: 'flex-start' }}>
              {/* Avatar Section */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                <div style={{ 
                  width: '100px', height: '100px', borderRadius: '50%', 
                  background: `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '36px', fontWeight: 700, color: '#fff',
                  boxShadow: `0 8px 32px ${colors.accentGlow}`
                }}>
                  {profile.name.charAt(0)}
                </div>
                <button style={{ fontSize: '13px', color: colors.accent, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                  Change Avatar
                </button>
              </div>

              {/* Form Section */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '400px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '8px' }}>Full Name</label>
                  <input 
                    value={profile.name} 
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    style={{ 
                      width: '100%', padding: '12px 16px', borderRadius: '8px', 
                      background: colors.bgElevated, border: `1px solid ${colors.border}`,
                      color: colors.textPrimary, fontSize: '14px', outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '8px' }}>Email Address</label>
                  <input 
                    value={profile.email} 
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    style={{ 
                      width: '100%', padding: '12px 16px', borderRadius: '8px', 
                      background: colors.bgElevated, border: `1px solid ${colors.border}`,
                      color: colors.textPrimary, fontSize: '14px', outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '8px' }}>Bio</label>
                  <textarea 
                    value={profile.bio} 
                    onChange={(e) => setProfile({...profile, bio: e.target.value})}
                    rows={4}
                    style={{ 
                      width: '100%', padding: '12px 16px', borderRadius: '8px', 
                      background: colors.bgElevated, border: `1px solid ${colors.border}`,
                      color: colors.textPrimary, fontSize: '14px', outline: 'none', resize: 'none'
                    }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )

      case 'appearance':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '24px' }}>Appearance</h2>
            
            {/* Theme Toggle */}
            <div style={{ marginBottom: '40px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: colors.textSecondary, marginBottom: '16px' }}>Theme Mode</h3>
              <div style={{ display: 'flex', gap: '16px' }}>
                {['dark', 'light'].map((mode) => (
                  <motion.div 
                    key={mode} 
                    onClick={() => theme !== mode && toggleTheme()}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{ 
                      flex: 1, height: '120px', borderRadius: '12px', cursor: 'pointer',
                      border: theme === mode ? `2px solid ${colors.accent}` : `1px solid ${colors.border}`,
                      background: mode === 'dark' ? '#0a0a0a' : '#ffffff',
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px',
                      maxWidth: '200px', position: 'relative'
                    }}
                  >
                    {theme === mode && (
                      <div style={{ position: 'absolute', top: '8px', right: '8px', background: colors.accent, borderRadius: '50%', padding: '2px' }}>
                        <Check size={12} color="#fff" />
                      </div>
                    )}
                    {mode === 'dark' ? <Moon size={24} color={mode === 'dark' ? '#fff' : '#000'} /> : <Sun size={24} color={mode === 'dark' ? '#fff' : '#000'} />}
                    <span style={{ fontSize: '14px', fontWeight: 500, color: mode === 'dark' ? '#fff' : '#000' }}>
                      {mode.charAt(0).toUpperCase() + mode.slice(1)} Mode
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Accent Color */}
            <div>
              <h3 style={{ fontSize: '14px', fontWeight: 600, color: colors.textSecondary, marginBottom: '16px' }}>Accent Color</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                {ACCENT_COLORS.map((color) => (
                  <motion.div 
                    key={color.id}
                    onClick={() => setAccentColor(color.id)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    style={{ 
                      width: '48px', height: '48px', borderRadius: '50%', cursor: 'pointer',
                      background: color.id,
                      border: accentColor === color.id ? '3px solid #fff' : 'none',
                      boxShadow: accentColor === color.id ? `0 0 0 2px ${color.id}` : 'none',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                  >
                    {accentColor === color.id && <Check size={20} color="#fff" />}
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )

      case 'security':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '24px' }}>Security</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ 
                padding: '20px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '10px', background: `${colors.accent}15`, borderRadius: '8px' }}>
                    <Lock size={20} color={colors.accent} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Password</h3>
                    <p style={{ fontSize: '13px', color: colors.textMuted }}>Last changed 3 months ago</p>
                  </div>
                </div>
                <button style={{ padding: '8px 16px', borderRadius: '6px', background: 'transparent', border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: '13px', cursor: 'pointer' }}>
                  Change Password
                </button>
              </div>

              <div style={{ 
                padding: '20px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '10px', background: `${colors.success}15`, borderRadius: '8px' }}>
                    <Smartphone size={20} color={colors.success} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Two-Factor Authentication</h3>
                    <p style={{ fontSize: '13px', color: colors.textMuted }}>Enabled via Authenticator App</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', color: colors.success, fontWeight: 500 }}>Active</span>
                  <div style={{ width: '40px', height: '22px', background: colors.success, borderRadius: '12px', position: 'relative' }}>
                    <div style={{ width: '18px', height: '18px', background: '#fff', borderRadius: '50%', position: 'absolute', top: '2px', right: '2px' }} />
                  </div>
                </div>
              </div>

              <div style={{ 
                padding: '20px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '10px', background: `${colors.textMuted}15`, borderRadius: '8px' }}>
                    <LogOut size={20} color={colors.textSecondary} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Active Sessions</h3>
                    <p style={{ fontSize: '13px', color: colors.textMuted }}>Windows PC • Chrome • Bangalore, IN</p>
                  </div>
                </div>
                 <button style={{ padding: '8px 16px', borderRadius: '6px', background: 'transparent', border: `1px solid ${colors.border}`, color: colors.textPrimary, fontSize: '13px', cursor: 'pointer' }}>
                  Manage Devices
                </button>
              </div>
            </div>
          </motion.div>
        )

      case 'data':
        return (
           <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '24px' }}>Data & Privacy</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ padding: '24px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: '12px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '8px' }}>Export Data</h3>
                <p style={{ fontSize: '13px', color: colors.textMuted, marginBottom: '20px', lineHeight: '1.5' }}>
                  Download a copy of your personal data, including transactions, portfolio history, and subscription details in JSON format.
                </p>
                <motion.button 
                  onClick={handleExport}
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', 
                    borderRadius: '8px', border: `1px solid ${colors.border}`,
                    background: colors.bgCard, color: colors.textPrimary, cursor: 'pointer',
                    fontSize: '14px', fontWeight: 500
                  }}>
                  <Download size={16} />
                  Export to JSON
                </motion.button>
              </div>

               <div style={{ padding: '24px', background: 'rgba(244, 63, 94, 0.05)', border: '1px solid rgba(244, 63, 94, 0.2)', borderRadius: '12px', marginTop: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#f43f5e', marginBottom: '8px' }}>Danger Zone</h3>
                <p style={{ fontSize: '13px', color: colors.textMuted, marginBottom: '20px', lineHeight: '1.5' }}>
                  Permanently delete your account and all associated data. This action cannot be undone.
                </p>
                <div style={{ display: 'flex', gap: '16px' }}>
                   <motion.button 
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    style={{ 
                      display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', 
                      borderRadius: '8px', border: 'none',
                      background: '#f43f5e', color: '#fff', cursor: 'pointer',
                      fontSize: '14px', fontWeight: 600
                    }}>
                    <Trash2 size={16} />
                    Delete Account
                  </motion.button>
                </div>
              </div>
            </div>
           </motion.div>
        )
      default: return null
    }
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', gap: '40px', minHeight: '80vh' }}>
      {/* Sidebar Navigation */}
      <div style={{ width: '240px', flexShrink: 0 }}>
        <h1 style={{ fontSize: '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>Settings</h1>
        <p style={{ fontSize: '14px', color: colors.textMuted, marginBottom: '32px' }}>Manage your preferences</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {TABS.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              whileHover={{ x: 4 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
                padding: '12px 16px', borderRadius: '12px', border: 'none',
                background: activeTab === tab.id ? colors.bgElevated : 'transparent',
                cursor: 'pointer', textAlign: 'left',
                color: activeTab === tab.id ? colors.accent : colors.textSecondary,
                fontWeight: activeTab === tab.id ? 600 : 500,
                position: 'relative', overflow: 'hidden'
              }}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTab"
                  style={{ 
                    position: 'absolute', left: 0, top: '50%', translateY: '-50%', 
                    width: '3px', height: '20px', background: colors.accent,
                    borderRadius: '0 4px 4px 0'
                  }} 
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, paddingTop: '20px' }}>
        <div style={{ 
          background: colors.bgCard, border: `1px solid ${colors.border}`, 
          borderRadius: '24px', padding: '40px', minHeight: '600px',
          ...chamferMd
        }}>
          {renderContent()}
        </div>
        
        {/* Save Bar (Visible on General/Security) */}
        <AnimatePresence>
          {['general', 'security'].includes(activeTab) && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              style={{ 
                marginTop: '10px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px'
              }}
            >
              {showSaveMessage && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ color: colors.success, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Check size={16} /> Saved successfully
                </motion.span>
              )}
              <motion.button
                onClick={handleSave}
                disabled={isSaving}
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px',
                  background: colors.accent, color: '#fff', border: 'none', borderRadius: '12px',
                  fontSize: '14px', fontWeight: 600, cursor: isSaving ? 'wait' : 'pointer',
                  ...chamferSm
                }}
              >
                {isSaving ? 'Saving...' : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
