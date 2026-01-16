import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Palette, 
  Shield, 
  Database, 
  Check, 
  Save, 
  LogOut, 
  Download, 
  Trash2, 
  Lock, 
  Smartphone,
  Eye,
  Type,
  Sparkles
} from 'lucide-react'
import { useTheme, THEMES, type ThemeName } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { useIsMobile } from '../hooks/useMediaQuery'

const TABS = [
  { id: 'general', label: 'General', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'data', label: 'Data & Privacy', icon: Database },
]

// Custom accent colors available for each theme
const ACCENT_PRESETS = [
  { id: 'default', name: 'Theme Default', color: null },
  { id: 'blue', name: 'Electric Blue', color: '#0096FF' },
  { id: 'emerald', name: 'Emerald', color: '#10b981' },
  { id: 'violet', name: 'Violet', color: '#8b5cf6' },
  { id: 'rose', name: 'Rose', color: '#f43f5e' },
  { id: 'amber', name: 'Amber', color: '#f59e0b' },
  { id: 'pink', name: 'Pink', color: '#ec4899' },
  { id: 'cyan', name: 'Cyan', color: '#06b6d4' },
]

// Mini dashboard preview component
function ThemePreview({ themeColors, isSelected }: { themeColors: any; isSelected: boolean }) {
  return (
    <div style={{
      width: '100%',
      height: '80px',
      borderRadius: '8px',
      overflow: 'hidden',
      background: themeColors.bgPrimary,
      display: 'flex',
      border: `2px solid ${isSelected ? themeColors.accent : 'transparent'}`,
      transition: 'border-color 0.2s'
    }}>
      {/* Sidebar mockup */}
      <div style={{
        width: '25%',
        height: '100%',
        background: themeColors.bgSecondary,
        borderRight: `1px solid ${themeColors.border}`,
        padding: '8px 6px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px'
      }}>
        <div style={{ width: '100%', height: '8px', borderRadius: '4px', background: themeColors.accent }} />
        <div style={{ width: '80%', height: '6px', borderRadius: '3px', background: themeColors.border }} />
        <div style={{ width: '70%', height: '6px', borderRadius: '3px', background: themeColors.border }} />
        <div style={{ width: '90%', height: '6px', borderRadius: '3px', background: themeColors.border }} />
      </div>
      
      {/* Content mockup */}
      <div style={{ flex: 1, padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <div style={{ 
            flex: 1, 
            height: '24px', 
            borderRadius: '6px', 
            background: themeColors.bgCard,
            border: `1px solid ${themeColors.border}`
          }} />
          <div style={{ 
            flex: 1, 
            height: '24px', 
            borderRadius: '6px', 
            background: themeColors.bgCard,
            border: `1px solid ${themeColors.border}`
          }} />
        </div>
        <div style={{ 
          flex: 1, 
          borderRadius: '6px', 
          background: themeColors.bgCard,
          border: `1px solid ${themeColors.border}`,
          display: 'flex',
          alignItems: 'flex-end',
          padding: '4px',
          gap: '2px'
        }}>
          {/* Mini bar chart */}
          {[40, 65, 45, 80, 55, 70].map((h, i) => (
            <div 
              key={i}
              style={{ 
                flex: 1, 
                height: `${h}%`, 
                borderRadius: '2px', 
                background: i === 3 ? themeColors.accent : themeColors.border
              }} 
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function Settings() {
  const { colors, themeName, setTheme, theme, accentColor, setAccentColor } = useTheme()
  const { user } = useAuth()
  const isMobile = useIsMobile()
  const [activeTab, setActiveTab] = useState('general')
  const [isSaving, setIsSaving] = useState(false)
  const [showSaveMessage, setShowSaveMessage] = useState(false)
  const [fontSize, setFontSize] = useState(100)
  const [reduceMotion, setReduceMotion] = useState(false)

  // Mock Form State
  const [profile, setProfile] = useState({
    name: user?.name || 'User',
    email: user?.email || 'user@example.com',
    bio: 'Finance enthusiast & smart investor.'
  })

  const handleSave = () => {
    setIsSaving(true)
    setTimeout(() => {
      setIsSaving(false)
      setShowSaveMessage(true)
      setTimeout(() => setShowSaveMessage(false), 3000)
    }, 1200)
  }

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ user, profile, theme: themeName, accentColor }, null, 2))
    const downloadAnchorNode = document.createElement('a')
    downloadAnchorNode.setAttribute("href", dataStr)
    downloadAnchorNode.setAttribute("download", "visnova_data_export.json")
    document.body.appendChild(downloadAnchorNode)
    downloadAnchorNode.click()
    downloadAnchorNode.remove()
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'general':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '24px' }}>Profile Settings</h2>
            
            <div style={{ display: 'flex', gap: isMobile ? '16px' : '32px', alignItems: 'flex-start', flexDirection: isMobile ? 'column' : 'row' }}>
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
                  <label style={{ display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
                  <input 
                    value={profile.name} 
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    style={{ 
                      width: '100%', padding: '12px 16px', borderRadius: '10px', 
                      background: colors.bgElevated, border: `1px solid ${colors.border}`,
                      color: colors.textPrimary, fontSize: '14px', outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email Address</label>
                  <input 
                    value={profile.email} 
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    style={{ 
                      width: '100%', padding: '12px 16px', borderRadius: '10px', 
                      background: colors.bgElevated, border: `1px solid ${colors.border}`,
                      color: colors.textPrimary, fontSize: '14px', outline: 'none'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', color: colors.textMuted, marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Bio</label>
                  <textarea 
                    value={profile.bio} 
                    onChange={(e) => setProfile({...profile, bio: e.target.value})}
                    rows={4}
                    style={{ 
                      width: '100%', padding: '12px 16px', borderRadius: '10px', 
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
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '8px' }}>Appearance</h2>
            <p style={{ fontSize: '14px', color: colors.textMuted, marginBottom: '32px' }}>Customize how Visnova looks and feels</p>
            
            {/* Theme Gallery */}
            <div style={{ marginBottom: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <Sparkles size={18} color={colors.accent} />
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Theme</h3>
              </div>
              
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', 
                gap: '16px' 
              }}>
                {THEMES.map((t) => (
                  <motion.div
                    key={t.id}
                    onClick={() => setTheme(t.id as ThemeName)}
                    whileHover={{ scale: 1.02, y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      cursor: 'pointer',
                      borderRadius: '16px',
                      padding: '16px',
                      background: colors.bgElevated,
                      border: themeName === t.id 
                        ? `2px solid ${colors.accent}` 
                        : `1px solid ${colors.border}`,
                      position: 'relative',
                      transition: 'all 0.2s'
                    }}
                  >
                    {/* Selected badge */}
                    {themeName === t.id && (
                      <div style={{
                        position: 'absolute',
                        top: '12px',
                        right: '12px',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: colors.accent,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Check size={14} color="#fff" />
                      </div>
                    )}
                    
                    {/* Theme preview */}
                    <ThemePreview themeColors={t.colors} isSelected={themeName === t.id} />
                    
                    {/* Theme info */}
                    <div style={{ marginTop: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '18px' }}>{t.icon}</span>
                        <span style={{ 
                          fontSize: '14px', 
                          fontWeight: 600, 
                          color: colors.textPrimary 
                        }}>
                          {t.name}
                        </span>
                      </div>
                      <p style={{ 
                        fontSize: '12px', 
                        color: colors.textMuted, 
                        marginTop: '6px',
                        lineHeight: 1.4
                      }}>
                        {t.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Accent Color Customization */}
            <div style={{ marginBottom: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <Palette size={18} color={colors.accent} />
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Accent Color</h3>
                <span style={{ fontSize: '12px', color: colors.textMuted, marginLeft: '8px' }}>(Optional override)</span>
              </div>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {ACCENT_PRESETS.map((preset) => {
                  const isSelected = preset.color === null 
                    ? accentColor === theme.colors.accent 
                    : accentColor === preset.color
                  const displayColor = preset.color || theme.colors.accent
                  
                  return (
                    <motion.button
                      key={preset.id}
                      onClick={() => setAccentColor(preset.color || theme.colors.accent)}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      title={preset.name}
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        cursor: 'pointer',
                        background: displayColor,
                        border: isSelected ? '3px solid #fff' : '2px solid transparent',
                        boxShadow: isSelected 
                          ? `0 0 0 3px ${displayColor}, 0 4px 12px ${displayColor}40` 
                          : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.2s'
                      }}
                    >
                      {isSelected && <Check size={20} color="#fff" />}
                    </motion.button>
                  )
                })}
              </div>
            </div>

            {/* Accessibility Options */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                <Eye size={18} color={colors.accent} />
                <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Accessibility</h3>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Font Size */}
                <div style={{
                  padding: '16px 20px',
                  background: colors.bgElevated,
                  borderRadius: '12px',
                  border: `1px solid ${colors.border}`
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Type size={18} color={colors.textSecondary} />
                      <span style={{ fontSize: '14px', fontWeight: 500, color: colors.textPrimary }}>Font Size</span>
                    </div>
                    <span style={{ fontSize: '14px', color: colors.accent, fontWeight: 600 }}>{fontSize}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="80" 
                    max="120" 
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    style={{ 
                      width: '100%', 
                      height: '6px',
                      borderRadius: '3px',
                      background: colors.border,
                      appearance: 'none',
                      cursor: 'pointer'
                    }}
                  />
                </div>

                {/* Reduce Motion */}
                <div style={{
                  padding: '16px 20px',
                  background: colors.bgElevated,
                  borderRadius: '12px',
                  border: `1px solid ${colors.border}`,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <Sparkles size={18} color={colors.textSecondary} />
                      <span style={{ fontSize: '14px', fontWeight: 500, color: colors.textPrimary }}>Reduce Motion</span>
                    </div>
                    <p style={{ fontSize: '12px', color: colors.textMuted, marginTop: '4px', marginLeft: '30px' }}>
                      Minimize animations and transitions
                    </p>
                  </div>
                  <button
                    onClick={() => setReduceMotion(!reduceMotion)}
                    style={{
                      width: '48px',
                      height: '26px',
                      borderRadius: '13px',
                      background: reduceMotion ? colors.accent : colors.border,
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'background 0.2s'
                    }}
                  >
                    <div style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: '#fff',
                      position: 'absolute',
                      top: '2px',
                      left: reduceMotion ? '24px' : '2px',
                      transition: 'left 0.2s'
                    }} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )

      case 'security':
        return (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <h2 style={{ fontSize: '20px', fontWeight: 600, color: colors.textPrimary, marginBottom: '24px' }}>Security</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ 
                padding: '20px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '10px', background: `${colors.accent}15`, borderRadius: '10px' }}>
                    <Lock size={20} color={colors.accent} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Password</h3>
                    <p style={{ fontSize: '13px', color: colors.textMuted }}>Last changed 3 months ago</p>
                  </div>
                </div>
                <button style={{ 
                  padding: '10px 18px', borderRadius: '8px', background: 'transparent', 
                  border: `1px solid ${colors.border}`, color: colors.textPrimary, 
                  fontSize: '13px', cursor: 'pointer', fontWeight: 500
                }}>
                  Change Password
                </button>
              </div>

              <div style={{ 
                padding: '20px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '10px', background: `${colors.success}15`, borderRadius: '10px' }}>
                    <Smartphone size={20} color={colors.success} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Two-Factor Authentication</h3>
                    <p style={{ fontSize: '13px', color: colors.textMuted }}>Enabled via Authenticator App</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '13px', color: colors.success, fontWeight: 600 }}>Active</span>
                  <div style={{ 
                    width: '44px', height: '24px', background: colors.success, 
                    borderRadius: '12px', position: 'relative' 
                  }}>
                    <div style={{ 
                      width: '20px', height: '20px', background: '#fff', 
                      borderRadius: '50%', position: 'absolute', top: '2px', right: '2px' 
                    }} />
                  </div>
                </div>
              </div>

              <div style={{ 
                padding: '20px', background: colors.bgElevated, border: `1px solid ${colors.border}`, borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ padding: '10px', background: `${colors.textMuted}15`, borderRadius: '10px' }}>
                    <LogOut size={20} color={colors.textSecondary} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '15px', fontWeight: 600, color: colors.textPrimary }}>Active Sessions</h3>
                    <p style={{ fontSize: '13px', color: colors.textMuted }}>Windows PC • Chrome • Bangalore, IN</p>
                  </div>
                </div>
                <button style={{ 
                  padding: '10px 18px', borderRadius: '8px', background: 'transparent', 
                  border: `1px solid ${colors.border}`, color: colors.textPrimary, 
                  fontSize: '13px', cursor: 'pointer', fontWeight: 500
                }}>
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
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ 
                padding: '24px', background: colors.bgElevated, 
                border: `1px solid ${colors.border}`, borderRadius: '16px' 
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.textPrimary, marginBottom: '8px' }}>
                  Export Your Data
                </h3>
                <p style={{ 
                  fontSize: '14px', color: colors.textMuted, marginBottom: '20px', lineHeight: '1.6' 
                }}>
                  Download a copy of your personal data, including transactions, portfolio history, and subscription details in JSON format.
                </p>
                <motion.button 
                  onClick={handleExport}
                  whileHover={{ scale: 1.02 }} 
                  whileTap={{ scale: 0.98 }}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px', 
                    borderRadius: '10px', border: `1px solid ${colors.border}`,
                    background: colors.bgCard, color: colors.textPrimary, cursor: 'pointer',
                    fontSize: '14px', fontWeight: 600
                  }}>
                  <Download size={18} />
                  Export to JSON
                </motion.button>
              </div>

              <div style={{ 
                padding: '24px', 
                background: `${colors.danger}08`, 
                border: `1px solid ${colors.danger}30`, 
                borderRadius: '16px', 
                marginTop: '8px' 
              }}>
                <h3 style={{ fontSize: '16px', fontWeight: 600, color: colors.danger, marginBottom: '8px' }}>
                  Danger Zone
                </h3>
                <p style={{ 
                  fontSize: '14px', color: colors.textMuted, marginBottom: '20px', lineHeight: '1.6' 
                }}>
                  Permanently delete your account and all associated data. This action cannot be undone.
                </p>
                <motion.button 
                  whileHover={{ scale: 1.02 }} 
                  whileTap={{ scale: 0.98 }}
                  style={{ 
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px', 
                    borderRadius: '10px', border: 'none',
                    background: colors.danger, color: '#fff', cursor: 'pointer',
                    fontSize: '14px', fontWeight: 600
                  }}>
                  <Trash2 size={18} />
                  Delete Account
                </motion.button>
              </div>
            </div>
          </motion.div>
        )
      default: 
        return null
    }
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '16px' : '40px', minHeight: isMobile ? 'auto' : '80vh' }}>
      {/* Sidebar Navigation */}
      <div style={{ width: isMobile ? '100%' : '260px', flexShrink: 0 }}>
        <h1 style={{ fontSize: isMobile ? '24px' : '28px', fontWeight: 700, color: colors.textPrimary, marginBottom: '8px' }}>Settings</h1>
        {!isMobile && <p style={{ fontSize: '14px', color: colors.textMuted, marginBottom: '32px' }}>Manage your preferences</p>}

        <div style={{ display: 'flex', flexDirection: isMobile ? 'row' : 'column', gap: '6px', overflowX: isMobile ? 'auto' : 'visible', paddingBottom: isMobile ? '8px' : '0', marginBottom: isMobile ? '0' : '0' }}>
          {TABS.map((tab) => (
            <motion.button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              whileHover={{ x: 4 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
                padding: '14px 18px', borderRadius: '12px', border: 'none',
                background: activeTab === tab.id ? colors.bgElevated : 'transparent',
                cursor: 'pointer', textAlign: 'left',
                color: activeTab === tab.id ? colors.accent : colors.textSecondary,
                fontWeight: activeTab === tab.id ? 600 : 500,
                fontSize: '14px',
                position: 'relative', overflow: 'hidden',
                transition: 'all 0.2s'
              }}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeSettingsTab"
                  style={{ 
                    position: 'absolute', left: 0, top: '50%', transform: 'translateY(-50%)', 
                    width: '3px', height: '24px', background: colors.accent,
                    borderRadius: '0 4px 4px 0'
                  }} 
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, paddingTop: isMobile ? '0' : '20px' }}>
        <div style={{ 
          background: colors.bgCard, 
          border: `1px solid ${colors.border}`, 
          borderRadius: isMobile ? '12px' : '20px', 
          padding: isMobile ? '20px' : '36px 40px', 
          minHeight: isMobile ? 'auto' : '600px'
        }}>
          {renderContent()}
        </div>
        
        {/* Save Bar */}
        <AnimatePresence>
          {['general', 'security'].includes(activeTab) && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: 20 }}
              style={{ 
                marginTop: '16px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px'
              }}
            >
              {showSaveMessage && (
                <motion.span 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  style={{ color: colors.success, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}
                >
                  <Check size={16} /> Saved successfully
                </motion.span>
              )}
              <motion.button
                onClick={handleSave}
                disabled={isSaving}
                whileHover={{ scale: 1.02 }} 
                whileTap={{ scale: 0.98 }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 28px',
                  background: colors.accent, color: '#fff', border: 'none', borderRadius: '12px',
                  fontSize: '14px', fontWeight: 600, cursor: isSaving ? 'wait' : 'pointer',
                  boxShadow: `0 4px 16px ${colors.accentGlow}`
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
