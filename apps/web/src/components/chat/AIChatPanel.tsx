import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Minimize2,
  Maximize2,
  Send,
  Paperclip,
  Mic,
  Sparkles,
  Bot,
  User,
  Image as ImageIcon,
  TrendingUp,
  PieChart,
  Loader2
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../context/AuthContext'
import type { ChatMessage } from './types'
import { ChartWidget } from './ChartWidget'

interface AIChatPanelProps {
  isOpen: boolean
  onClose: () => void
}

export function AIChatPanel({ isOpen, onClose }: AIChatPanelProps) {
  const { colors, theme } = useTheme()
  const { user } = useAuth()
  const isDark = theme === 'dark'
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your AI financial assistant. I can help you with:

• 📊 Analyzing your spending patterns
• 💰 Investment insights & portfolio review
• 🎯 Budget planning & savings goals
• 📈 Market trends & stock analysis

What would you like to explore today?`,
      timestamp: new Date(),
      widgets: []
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const suggestions = [
    { icon: PieChart, text: 'Show my spending breakdown' },
    { icon: TrendingUp, text: 'How are my investments doing?' },
    { icon: ImageIcon, text: 'Analyze a receipt' },
  ]

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
      widgets: []
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)
    setShowSuggestions(false)

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/chat/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: input,
          userId: user?.id,
          history: messages.slice(-10) // Last 10 messages for context
        })
      })

      const data = await response.json()
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message || "I'm having trouble processing that. Please try again.",
        timestamp: new Date(),
        widgets: data.widgets || []
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sorry, I couldn't connect to the AI service. Please try again later.",
        timestamp: new Date(),
        widgets: []
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSuggestionClick = (text: string) => {
    setInput(text)
    setTimeout(() => handleSend(), 100)
  }

  const panelWidth = isExpanded ? 500 : 380

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: panelWidth, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: panelWidth, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          style={{
            position: 'fixed',
            right: 0,
            top: 0,
            bottom: 0,
            width: panelWidth,
            background: isDark 
              ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.98), rgba(30, 41, 59, 0.95))'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(248, 250, 252, 0.95))',
            backdropFilter: 'blur(20px)',
            borderLeft: `1px solid ${colors.border}`,
            display: 'flex',
            flexDirection: 'column',
            zIndex: 100,
            boxShadow: isDark 
              ? '-10px 0 40px rgba(0, 0, 0, 0.5)'
              : '-10px 0 40px rgba(0, 0, 0, 0.1)'
          }}
        >
          {/* Header */}
          <div style={{
            padding: '16px 20px',
            borderBottom: `1px solid ${colors.border}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            background: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.5)'
          }}>
            <div style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              background: `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: `0 4px 15px ${colors.accent}40`
            }}>
              <Sparkles size={20} color="white" />
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>
                Void AI
              </h3>
              <p style={{ fontSize: 12, color: colors.textMuted, margin: 0 }}>
                Your financial assistant
              </p>
            </div>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              style={{
                padding: 8,
                background: 'transparent',
                border: 'none',
                color: colors.textMuted,
                cursor: 'pointer',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
            <button
              onClick={onClose}
              style={{
                padding: 8,
                background: 'transparent',
                border: 'none',
                color: colors.textMuted,
                cursor: 'pointer',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16
          }}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  display: 'flex',
                  gap: 12,
                  flexDirection: message.role === 'user' ? 'row-reverse' : 'row'
                }}
              >
                {/* Avatar */}
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: message.role === 'user'
                    ? `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`
                    : isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  {message.role === 'user' 
                    ? <User size={16} color="white" />
                    : <Bot size={16} color={colors.accent} />
                  }
                </div>

                {/* Message Content */}
                <div style={{
                  maxWidth: '80%',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8
                }}>
                  <div style={{
                    padding: '12px 16px',
                    borderRadius: 16,
                    borderTopLeftRadius: message.role === 'user' ? 16 : 4,
                    borderTopRightRadius: message.role === 'user' ? 4 : 16,
                    background: message.role === 'user'
                      ? `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`
                      : isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                    color: message.role === 'user' ? 'white' : colors.textPrimary,
                    fontSize: 14,
                    lineHeight: 1.6,
                    whiteSpace: 'pre-wrap'
                  }}>
                    {message.content}
                  </div>

                  {/* Widgets */}
                  {message.widgets && message.widgets.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {message.widgets.map((widget, idx) => (
                        <ChartWidget key={idx} widget={widget} />
                      ))}
                    </div>
                  )}

                  <span style={{
                    fontSize: 10,
                    color: colors.textMuted,
                    textAlign: message.role === 'user' ? 'right' : 'left'
                  }}>
                    {new Date(message.timestamp).toLocaleTimeString('en', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.div>
            ))}

            {/* Loading indicator */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{ display: 'flex', gap: 12 }}
              >
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Bot size={16} color={colors.accent} />
                </div>
                <div style={{
                  padding: '12px 16px',
                  borderRadius: 16,
                  borderTopLeftRadius: 4,
                  background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <Loader2 size={16} color={colors.accent} className="animate-spin" style={{ animation: 'spin 1s linear infinite' }} />
                  <span style={{ fontSize: 14, color: colors.textMuted }}>Thinking...</span>
                </div>
              </motion.div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions */}
          {showSuggestions && messages.length <= 1 && (
            <div style={{
              padding: '0 20px 12px',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8
            }}>
              {suggestions.map((suggestion, idx) => (
                <motion.button
                  key={idx}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleSuggestionClick(suggestion.text)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 12px',
                    background: isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.08)',
                    border: `1px solid ${colors.accent}30`,
                    borderRadius: 20,
                    color: colors.accent,
                    fontSize: 12,
                    fontWeight: 500,
                    cursor: 'pointer'
                  }}
                >
                  <suggestion.icon size={14} />
                  {suggestion.text}
                </motion.button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{
            padding: '16px 20px',
            borderTop: `1px solid ${colors.border}`,
            background: isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(255, 255, 255, 0.5)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 16px',
              background: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)',
              borderRadius: 12,
              border: `1px solid ${colors.border}`
            }}>
              <button
                style={{
                  padding: 6,
                  background: 'transparent',
                  border: 'none',
                  color: colors.textMuted,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Attach image"
              >
                <Paperclip size={18} />
              </button>
              
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Ask me anything about your finances..."
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  fontSize: 14,
                  color: colors.textPrimary
                }}
              />

              <button
                style={{
                  padding: 6,
                  background: 'transparent',
                  border: 'none',
                  color: colors.textMuted,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Voice input"
              >
                <Mic size={18} />
              </button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: input.trim() 
                    ? `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`
                    : isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                  border: 'none',
                  color: input.trim() ? 'white' : colors.textMuted,
                  cursor: input.trim() ? 'pointer' : 'default',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: input.trim() ? `0 4px 15px ${colors.accent}40` : 'none'
                }}
              >
                <Send size={16} />
              </motion.button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// CSS for spin animation
const style = document.createElement('style')
style.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`
document.head.appendChild(style)
