import React, { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from 'react'
import { api } from '../services/api'

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, name: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(localStorage.getItem('auth_token'))
  const [isLoading, setIsLoading] = useState(true)

  const logout = useCallback(() => {
    api.logout()
    setUser(null)
    setToken(null)
    localStorage.removeItem('auth_token')
  }, [])

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('auth_token')
      if (storedToken) {
        try {
          api.setToken(storedToken)
          const userData = await api.getMe()
          setUser(userData)
          setToken(storedToken)
        } catch (error) {
          console.error('Auth check failed:', error)
          logout()
        }
      }
      setIsLoading(false)
    }
    initAuth()
  }, [logout])

  const login = async (email: string, password: string) => {
    const data = await api.login(email, password)
    setUser(data.user)
    setToken(data.token)
  }

  const register = async (email: string, password: string, name: string) => {
    const data = await api.register(email, password, name)
    setUser(data.user)
    setToken(data.token)
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
