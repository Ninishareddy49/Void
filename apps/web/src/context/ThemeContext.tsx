import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'

type Theme = 'dark' | 'light'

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
  
  // Accents - Bright Blue #0096FF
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
}

const darkTheme: ThemeColors = {
  bgPrimary: '#030303',
  bgSecondary: '#080808',
  bgCard: '#0a0a0a',
  bgElevated: '#101010',
  
  textPrimary: '#ffffff',
  textSecondary: 'rgba(255,255,255,0.7)',
  textMuted: 'rgba(255,255,255,0.4)',
  
  border: 'rgba(255,255,255,0.06)',
  borderLight: 'rgba(255,255,255,0.1)',
  
  // Bright Blue
  accent: '#0096FF',
  accentLight: '#3DB2FF',
  accentGlow: 'rgba(0,150,255,0.15)',
  
  success: '#10b981',
  warning: '#f59e0b',
  danger: '#f43f5e',
  
  glassBg: 'rgba(10,10,10,0.9)',
  glassOverlay: 'rgba(255,255,255,0.04)'
}

const lightTheme: ThemeColors = {
  bgPrimary: '#f8fafc',
  bgSecondary: '#ffffff',
  bgCard: '#ffffff',
  bgElevated: '#ffffff',
  
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#94a3b8',
  
  border: 'rgba(0,0,0,0.08)',
  borderLight: 'rgba(0,0,0,0.12)',
  
  // Bright Blue
  accent: '#0077CC',
  accentLight: '#0096FF',
  accentGlow: 'rgba(0,150,255,0.12)',
  
  success: '#059669',
  warning: '#d97706',
  danger: '#dc2626',
  
  glassBg: 'rgba(255,255,255,0.95)',
  glassOverlay: 'rgba(0,0,0,0.03)'
}

interface ThemeContextType {
  theme: Theme
  colors: ThemeColors
  toggleTheme: () => void
  setTheme: (theme: Theme) => void
  accentColor: string
  setAccentColor: (color: string) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('visnova-theme')
      return (saved === 'light' || saved === 'dark') ? saved : 'dark'
    }
    return 'dark'
  })

  /* DYNAMIC ACCENT SUPPORT */
  const [accentColor, setAccentColorState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('visnova-accent') || '#0096FF'
    }
    return '#0096FF'
  })

  useEffect(() => {
    localStorage.setItem('visnova-accent', accentColor)
  }, [accentColor])

  const setAccentColor = (color: string) => setAccentColorState(color)

  // Merge base theme with dynamic accent
  const baseColors = theme === 'dark' ? darkTheme : lightTheme
  
  // Create derived colors object
  const colors = {
    ...baseColors,
    accent: accentColor,
    accentLight: accentColor, // Robust for now
    accentGlow: `${accentColor}25` // Simply appending hex opacity
  }

  useEffect(() => {
    localStorage.setItem('visnova-theme', theme)
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.style.setProperty('--accent-color', accentColor)
  }, [theme, accentColor])

  const toggleTheme = () => {
    setThemeState(prev => prev === 'dark' ? 'light' : 'dark')
  }

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
  }

  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme, setTheme, accentColor, setAccentColor }}>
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

export { darkTheme, lightTheme }
export type { Theme }
