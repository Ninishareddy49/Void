import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

// Theme type - now supports 5 premium themes
export type ThemeName = 
  | 'midnight-void'
  | 'crystal-light'
  | 'forest-depths'
  | 'aurora-borealis'
  | 'sunset-ember'

export interface ThemeColors {
  // Backgrounds
  bgPrimary: string
  bgSecondary: string
  bgCard: string
  bgElevated: string
  
  // Text
  textPrimary: string
  textSecondary: string
  textMuted: string
  
  // Borders
  border: string
  borderLight: string
  
  // Accents
  accent: string
  accentLight: string
  accentGlow: string
  
  // Semantic
  success: string
  warning: string
  danger: string
  
  // Special
  glassBg: string
  glassOverlay: string
  
  // Chart colors (array for multi-series)
  chartColors: string[]
}

export interface ThemeDefinition {
  id: ThemeName
  name: string
  description: string
  icon: string
  isDark: boolean
  colors: ThemeColors
}

// ============================================
// 🌙 MIDNIGHT VOID - Deep black + electric blue
// ============================================
const midnightVoid: ThemeDefinition = {
  id: 'midnight-void',
  name: 'Midnight Void',
  description: 'Deep, immersive dark theme with electric blue accents',
  icon: '🌙',
  isDark: true,
  colors: {
    bgPrimary: '#030303',
    bgSecondary: '#0a0a0a',
    bgCard: '#0f0f0f',
    bgElevated: '#151515',
    
    textPrimary: '#ffffff',
    textSecondary: '#a1a1aa',
    textMuted: '#52525b',
    
    border: 'rgba(255,255,255,0.06)',
    borderLight: 'rgba(255,255,255,0.1)',
    
    accent: '#0096FF',
    accentLight: '#38bdf8',
    accentGlow: 'rgba(0,150,255,0.15)',
    
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#f43f5e',
    
    glassBg: 'rgba(10,10,10,0.95)',
    glassOverlay: 'rgba(255,255,255,0.04)',
    
    chartColors: ['#0096FF', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899']
  }
}

// ============================================
// ☀️ CRYSTAL LIGHT - Clean white + royal blue
// ============================================
const crystalLight: ThemeDefinition = {
  id: 'crystal-light',
  name: 'Crystal Light',
  description: 'Clean, bright theme with soft blue accents',
  icon: '☀️',
  isDark: false,
  colors: {
    bgPrimary: '#fafafa',
    bgSecondary: '#ffffff',
    bgCard: '#ffffff',
    bgElevated: '#f4f4f5',
    
    textPrimary: '#18181b',
    textSecondary: '#52525b',
    textMuted: '#a1a1aa',
    
    border: 'rgba(0,0,0,0.08)',
    borderLight: 'rgba(0,0,0,0.12)',
    
    accent: '#2563eb',
    accentLight: '#3b82f6',
    accentGlow: 'rgba(37,99,235,0.12)',
    
    success: '#059669',
    warning: '#d97706',
    danger: '#dc2626',
    
    glassBg: 'rgba(255,255,255,0.95)',
    glassOverlay: 'rgba(0,0,0,0.03)',
    
    chartColors: ['#2563eb', '#059669', '#d97706', '#dc2626', '#7c3aed', '#db2777']
  }
}

// ============================================
// 🌲 FOREST DEPTHS - Nature greens
// ============================================
const forestDepths: ThemeDefinition = {
  id: 'forest-depths',
  name: 'Forest Depths',
  description: 'Nature-inspired dark theme with emerald greens',
  icon: '🌲',
  isDark: true,
  colors: {
    bgPrimary: '#0c1410',
    bgSecondary: '#111c16',
    bgCard: '#142318',
    bgElevated: '#1a2c1f',
    
    textPrimary: '#ecfdf5',
    textSecondary: '#a7f3d0',
    textMuted: '#6ee7b7',
    
    border: 'rgba(34,197,94,0.12)',
    borderLight: 'rgba(34,197,94,0.18)',
    
    accent: '#22c55e',
    accentLight: '#4ade80',
    accentGlow: 'rgba(34,197,94,0.2)',
    
    success: '#34d399',
    warning: '#fbbf24',
    danger: '#f87171',
    
    glassBg: 'rgba(12,20,16,0.95)',
    glassOverlay: 'rgba(34,197,94,0.05)',
    
    chartColors: ['#22c55e', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb7185']
  }
}

// ============================================
// 🔮 AURORA BOREALIS - Mystical purple + cyan
// ============================================
const auroraBorealis: ThemeDefinition = {
  id: 'aurora-borealis',
  name: 'Aurora Borealis',
  description: 'Mystical theme with purple and cyan gradients',
  icon: '🔮',
  isDark: true,
  colors: {
    bgPrimary: '#0f0b15',
    bgSecondary: '#150f1f',
    bgCard: '#1a1325',
    bgElevated: '#221a2e',
    
    textPrimary: '#f5f3ff',
    textSecondary: '#c4b5fd',
    textMuted: '#a78bfa',
    
    border: 'rgba(168,85,247,0.12)',
    borderLight: 'rgba(168,85,247,0.18)',
    
    accent: '#a855f7',
    accentLight: '#c084fc',
    accentGlow: 'rgba(168,85,247,0.2)',
    
    success: '#22d3ee',
    warning: '#fbbf24',
    danger: '#fb7185',
    
    glassBg: 'rgba(15,11,21,0.95)',
    glassOverlay: 'rgba(168,85,247,0.05)',
    
    chartColors: ['#a855f7', '#22d3ee', '#fbbf24', '#fb7185', '#34d399', '#f472b6']
  }
}

// ============================================
// 🌅 SUNSET EMBER - Warm orange tones
// ============================================
const sunsetEmber: ThemeDefinition = {
  id: 'sunset-ember',
  name: 'Sunset Ember',
  description: 'Warm, cozy theme with orange and amber tones',
  icon: '🌅',
  isDark: true,
  colors: {
    bgPrimary: '#120c08',
    bgSecondary: '#1a1310',
    bgCard: '#211a15',
    bgElevated: '#2a211b',
    
    textPrimary: '#fef3c7',
    textSecondary: '#fcd34d',
    textMuted: '#d97706',
    
    border: 'rgba(249,115,22,0.12)',
    borderLight: 'rgba(249,115,22,0.18)',
    
    accent: '#f97316',
    accentLight: '#fb923c',
    accentGlow: 'rgba(249,115,22,0.2)',
    
    success: '#84cc16',
    warning: '#eab308',
    danger: '#f43f5e',
    
    glassBg: 'rgba(18,12,8,0.95)',
    glassOverlay: 'rgba(249,115,22,0.05)',
    
    chartColors: ['#f97316', '#eab308', '#84cc16', '#f43f5e', '#a855f7', '#22d3ee']
  }
}

// All themes registry
export const THEMES: ThemeDefinition[] = [
  midnightVoid,
  crystalLight,
  forestDepths,
  auroraBorealis,
  sunsetEmber
]

export const getThemeById = (id: ThemeName): ThemeDefinition => {
  return THEMES.find(t => t.id === id) || midnightVoid
}

// Context
interface ThemeContextType {
  themeName: ThemeName
  theme: ThemeDefinition
  colors: ThemeColors
  setTheme: (name: ThemeName) => void
  isDark: boolean
  // Legacy support
  toggleTheme: () => void
  accentColor: string
  setAccentColor: (color: string) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('visnova-theme-v2') as ThemeName
      if (saved && THEMES.find(t => t.id === saved)) {
        return saved
      }
      // Migration from old theme
      const oldTheme = localStorage.getItem('visnova-theme')
      if (oldTheme === 'light') return 'crystal-light'
    }
    return 'midnight-void'
  })

  // Custom accent color override (optional)
  const [customAccent, setCustomAccent] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('visnova-custom-accent')
    }
    return null
  })

  const theme = getThemeById(themeName)
  
  // Merge custom accent if set
  const colors: ThemeColors = customAccent 
    ? {
        ...theme.colors,
        accent: customAccent,
        accentLight: customAccent,
        accentGlow: `${customAccent}25`
      }
    : theme.colors

  useEffect(() => {
    localStorage.setItem('visnova-theme-v2', themeName)
    document.documentElement.setAttribute('data-theme', themeName)
    document.documentElement.setAttribute('data-dark', theme.isDark.toString())
    
    // Set CSS custom properties for global access
    const root = document.documentElement.style
    root.setProperty('--accent-color', colors.accent)
    root.setProperty('--bg-primary', colors.bgPrimary)
    root.setProperty('--bg-card', colors.bgCard)
    root.setProperty('--text-primary', colors.textPrimary)
    root.setProperty('--border-color', colors.border)
  }, [themeName, colors, theme.isDark])

  useEffect(() => {
    if (customAccent) {
      localStorage.setItem('visnova-custom-accent', customAccent)
    } else {
      localStorage.removeItem('visnova-custom-accent')
    }
  }, [customAccent])

  const setTheme = (name: ThemeName) => {
    setThemeName(name)
    // Reset custom accent when changing themes
    setCustomAccent(null)
  }

  // Legacy toggle between midnight-void and crystal-light
  const toggleTheme = () => {
    setThemeName(prev => prev === 'crystal-light' ? 'midnight-void' : 'crystal-light')
  }

  const setAccentColor = (color: string) => {
    setCustomAccent(color)
  }

  return (
    <ThemeContext.Provider value={{
      themeName,
      theme,
      colors,
      setTheme,
      isDark: theme.isDark,
      toggleTheme,
      accentColor: colors.accent,
      setAccentColor
    }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}

// Legacy exports for backwards compatibility
export const darkTheme = midnightVoid.colors
export const lightTheme = crystalLight.colors
export type Theme = 'dark' | 'light'
