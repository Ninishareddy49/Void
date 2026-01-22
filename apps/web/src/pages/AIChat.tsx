import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import {
  Send,
  Mic,
  Sparkles,
  Bot,
  User,
  TrendingUp,
  PieChart,
  Loader2,
  Target,
  Wallet,
  CreditCard,
  BarChart3,
  Plus,
  Image as ImageIcon,
  Settings,
  AlignLeft
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import type { ChatMessage, ChatResponseLength } from '../components/chat/types'
import { ChartWidget } from '../components/chat/ChartWidget'
import { TableWidget } from '../components/chat/TableWidget'

const quickActions = [
  { icon: PieChart, text: 'What are my spending habits?', color: '#ec4899' },
  { icon: TrendingUp, text: 'How are my investments?', color: '#10b981' },
  { icon: Target, text: 'Help me save money', color: '#f59e0b' },
  { icon: CreditCard, text: "What's my credit score?", color: '#8b5cf6' },
  { icon: Wallet, text: 'My subscription costs', color: '#3b82f6' },
  { icon: BarChart3, text: 'Show me a spending chart', color: '#06b6d4' },
]

export default function AIChat() {
  const { colors } = useTheme()
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('sessionId')
  
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  
  // Advanced Controls State
  const [responseLength, setResponseLength] = useState<ChatResponseLength>('default')
  const [generateVisuals, setGenerateVisuals] = useState(true)
  const [showMenu, setShowMenu] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Voice Input Logic
  const [isListening, setIsListening] = useState(false)

  const handleVoiceInput = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      // @ts-expect-error - webkitSpeechRecognition not in standard types
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition
      const recognition = new SpeechRecognition()
      recognition.lang = 'en-US'
      recognition.continuous = false
      recognition.interimResults = false

      recognition.onstart = () => setIsListening(true)
      recognition.onend = () => setIsListening(false)
      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0][0].transcript
        setInput((prev) => (prev ? prev + ' ' + transcript : transcript))
      }
      
      recognition.start()
    } else {
      alert('Voice input is not supported in this browser.')
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Initial load logic
  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId)
    } else {
      // If no session ID, reset to new chat state
      setMessages([{
        id: '1',
        role: 'assistant',
        content: `Hey ${user?.name?.split(' ')[0] || 'there'}! 👋 How can I help you with your finances today?`,
        timestamp: new Date(),
        widgets: []
      }])
    }
  }, [sessionId, user?.name])

  const loadSession = async (id: string) => {
    try {
      setIsLoading(true)
      const response = await fetch(`http://127.0.0.1:3001/api/chat/sessions/${id}`)
      if (response.ok) {
        const session = await response.json()
        setMessages(session.messages || [])
      }
    } catch (error) {
      console.error('Failed to load session:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const saveSession = async (newMessages: ChatMessage[]) => {
    if (!user?.id) return

    try {
      // Generate title from first user message
      const firstUserMsg = newMessages.find(m => m.role === 'user')
      const title = firstUserMsg?.content.slice(0, 40) || 'New Chat'

      if (sessionId) {
        // Update existing session
        await fetch(`http://127.0.0.1:3001/api/chat/sessions/${sessionId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: newMessages, title })
        })
      } else {
        // Create new session logic would go here if we want auto-save on first message
        // For now, we rely on the session list to create IDs or this logic needs expansion
      }
    } catch (error: unknown) {
      console.error('Failed to save session:', error)
    }
  }

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
      widgets: []
    }

    const newMessages = [...messages, userMessage]
    setMessages(newMessages)
    setInput('')
    setIsLoading(true)

    console.log('Sending message:', text) // Debug log
    try {
      const response = await fetch('http://127.0.0.1:3001/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || '59f9e6b3-42dd-4e53-9082-e08c7f04d4f5', // Fallback to known valid ID for testing
          message: text,
          history: messages.map(m => ({ role: m.role, content: m.content })),
          responseLength,
          generateVisuals
        })
      })

      const data = await response.json()
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
        widgets: data.widgets || []
      }

      const updatedMessages = [...newMessages, aiMessage]
      setMessages(updatedMessages)
      saveSession(updatedMessages)

    } catch (error) {
      console.error('Chat error:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sorry, I couldn't connect to the AI service. Please try again.",
        timestamp: new Date(),
        widgets: []
      }
      setMessages([...newMessages, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }



  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 32px)',
      background: colors.bgPrimary,
      borderRadius: 16,
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 24px',
        borderBottom: `1px solid ${colors.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: colors.bgCard
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40,
            borderRadius: 12,
            background: `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <Sparkles size={20} color="white" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, color: colors.textPrimary }}>Void AI</h2>
            <p style={{ margin: 0, fontSize: 12, color: colors.textMuted }}>Financial Intelligence</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <motion.div
            animate={{ 
              scale: isLoading ? [1, 1.2, 1] : 1,
              opacity: isLoading ? 1 : 0.5 
            }}
            transition={{ repeat: Infinity, duration: 2 }}
            style={{
              padding: '6px 12px',
              borderRadius: 20,
              background: colors.bgPrimary,
              border: `1px solid ${colors.border}`,
              display: 'flex', alignItems: 'center', gap: 6
            }}
          >
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: isLoading ? '#10b981' : colors.textMuted
            }} />
            <span style={{ fontSize: 12, color: colors.textSecondary }}>
              {isLoading ? 'Processing...' : 'Ready'}
            </span>
          </motion.div>
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 32 // More breathing room for seamless look
      }}>
        {messages.map((msg) => {
          const isUser = msg.role === 'user'
          return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
              flexDirection: isUser ? 'row-reverse' : 'row',
              maxWidth: isUser ? '75%' : '100%',
              marginLeft: isUser ? 'auto' : 0,
              marginRight: isUser ? 0 : 'auto'
            }}
          >
            {/* Avatar */}
            <div style={{
              width: 36, height: 36,
              borderRadius: '50%',
              background: isUser 
                ? `linear-gradient(135deg, ${colors.accent}, ${colors.accentLight})`
                : `linear-gradient(135deg, ${colors.accent}20, ${colors.accent}40)`,
              border: `1px solid ${isUser ? 'transparent' : colors.accent}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0
            }}>
              {isUser 
                ? <User size={18} color="white" /> 
                : <Bot size={18} color={colors.accent} />
              }
            </div>

            {/* Content */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
              {/* User Message - Bubble Style */}
              {isUser ? (
                <div style={{
                  background: `${colors.accent}15`,
                  border: `1px solid ${colors.accent}30`,
                  borderRadius: '20px 20px 4px 20px',
                  padding: '12px 16px',
                  fontSize: 14,
                  lineHeight: 1.6,
                  color: colors.textPrimary
                }}>
                  {msg.content}
                </div>
              ) : (
                <>
                  {/* AI Header */}
                  <div style={{ 
                    fontSize: 13, 
                    fontWeight: 600, 
                    color: colors.accent,
                    marginBottom: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    Void AI
                    {msg.source && (
                      <span style={{ 
                        fontSize: 10, 
                        padding: '2px 6px', 
                        borderRadius: 4,
                        background: msg.source === 'gemini' ? 'rgba(124, 58, 237, 0.1)' : 'rgba(107, 114, 128, 0.1)',
                        color: msg.source === 'gemini' ? '#7c3aed' : '#6b7280',
                        fontWeight: 500
                      }}>
                        {msg.source === 'gemini' ? 'Gemini 2.0' : 'System'}
                      </span>
                    )}
                  </div>

                  {/* AI Response - Clean, No Box */}
                  <div style={{ 
                    fontSize: 14, 
                    lineHeight: 1.8, 
                    color: colors.textSecondary 
                  }}>
                    <ReactMarkdown
                      components={{
                        p: ({children}) => <p style={{ margin: '0 0 14px 0' }}>{children}</p>,
                        strong: ({children}) => <span style={{ color: colors.textPrimary, fontWeight: 700 }}>{children}</span>,
                        em: ({children}) => <em style={{ color: colors.textMuted, fontStyle: 'italic' }}>{children}</em>,
                        h1: ({children}) => <h1 style={{ fontSize: 20, margin: '24px 0 12px', color: colors.textPrimary, fontWeight: 700 }}>{children}</h1>,
                        h2: ({children}) => <h2 style={{ fontSize: 17, margin: '20px 0 10px', color: colors.textPrimary, fontWeight: 600 }}>{children}</h2>,
                        h3: ({children}) => <h3 style={{ fontSize: 15, margin: '16px 0 8px', color: colors.textPrimary, fontWeight: 600 }}>{children}</h3>,
                        hr: () => <hr style={{ border: 'none', borderTop: `1px solid ${colors.border}`, margin: '20px 0' }} />,
                        blockquote: ({children}) => (
                          <blockquote style={{ 
                            borderLeft: `3px solid ${colors.accent}`, 
                            paddingLeft: 16, 
                            margin: '16px 0',
                            color: colors.textMuted,
                            fontStyle: 'italic'
                          }}>
                            {children}
                          </blockquote>
                        ),
                        ul: ({children}) => <ul style={{ paddingLeft: 24, margin: '0 0 14px' }}>{children}</ul>,
                        ol: ({children}) => <ol style={{ paddingLeft: 24, margin: '0 0 14px' }}>{children}</ol>,
                        li: ({children}) => <li style={{ marginBottom: 6 }}>{children}</li>,
                        code: ({children}) => (
                          <code style={{ 
                            background: colors.bgCard, 
                            padding: '2px 6px', 
                            borderRadius: 4, 
                            fontSize: 13,
                            fontFamily: 'monospace'
                          }}>
                            {children}
                          </code>
                        ),
                        table: ({children}) => (
                          <div style={{ overflowX: 'auto', margin: '16px 0', border: `1px solid ${colors.border}`, borderRadius: 8 }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>{children}</table>
                          </div>
                        ),
                        th: ({children}) => <th style={{ padding: '10px 14px', borderBottom: `2px solid ${colors.border}`, textAlign: 'left', fontWeight: 600, color: colors.textPrimary, background: colors.bgCard }}>{children}</th>,
                        td: ({children}) => <td style={{ padding: '10px 14px', borderBottom: `1px solid ${colors.border}` }}>{children}</td>,
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>

                  {/* Widgets (Charts & Tables) */}
                  {msg.widgets && msg.widgets.length > 0 && (
                    <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      {msg.widgets.map((widget, i) => (
                        <div key={i} style={{ width: '100%', maxWidth: 500 }}>
                          {widget.type === 'chart' && <ChartWidget widget={widget} />}
                          {widget.type === 'table' && <TableWidget widget={widget} />}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )})}
        {isLoading && (
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
             <div style={{
              width: 32, height: 32,
              borderRadius: '50%',
              background: colors.accent,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Bot size={18} color="white" />
            </div>
            <Loader2 className="animate-spin" size={20} color={colors.textMuted} />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{
        padding: '24px 32px',
        background: `linear-gradient(to top, ${colors.bgPrimary} 100%, transparent 0%)`,
      }}>
        {/* Quick Actions (if empty) */}
        {messages.length <= 1 && (
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 16, marginBottom: 8 }}>
            {quickActions.map((action, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.05, y: -2 }}
                onClick={() => handleSend(action.text)}
                style={{
                  padding: '8px 16px',
                  background: colors.bgCard,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 20,
                  display: 'flex', alignItems: 'center', gap: 8,
                  cursor: 'pointer',
                  flexShrink: 0,
                  color: colors.textSecondary,
                  fontSize: 13
                }}
              >
                <action.icon size={14} color={action.color} />
                {action.text}
              </motion.button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div style={{
          position: 'relative',
          background: colors.bgCard,
          border: `1px solid ${showMenu ? colors.accent : colors.border}`,
          borderRadius: 24,
          padding: '8px 8px 8px 20px',
          display: 'flex',
          alignItems: 'center',
          boxShadow: showMenu ? `0 0 0 2px ${colors.accent}20` : '0 4px 20px rgba(0,0,0,0.05)',
          transition: 'all 0.2s'
        }}>
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder="Ask anything..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 16,
              color: colors.textPrimary,
              resize: 'none',
              height: 24,
              maxHeight: 120,
              padding: '12px 0',
              fontFamily: 'inherit',
              overflow: 'hidden' // Hide scroll for clean look, auto-resize handles it
            }}
          />
          <style>{`
            textarea::-webkit-scrollbar { display: none; }
          `}</style>


          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
             {/* Mic */}
             <button
              onClick={handleVoiceInput}
              style={{
                padding: 10,
                borderRadius: '50%',
                background: isListening ? colors.accent + '20' : 'transparent',
                border: 'none',
                color: isListening ? colors.accent : colors.textMuted,
                cursor: 'pointer',
                transition: '0.2s',
                animation: isListening ? 'pulse 1.5s infinite' : 'none'
              }}
              title="Voice Input"
            >
              <Mic size={20} />
            </button>

            {/* White Circle Menu Toggle */}
            <div style={{ position: 'relative' }}>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowMenu(!showMenu)}
                style={{
                  width: 40, height: 40,
                  borderRadius: '50%',
                  background: colors.bgPrimary, // "White" (or theme bg)
                  border: `1px solid ${colors.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                  color: showMenu ? colors.accent : colors.textPrimary,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
                }}
              >
                {showMenu ? <Settings size={20} /> : <Plus size={20} />}
              </motion.button>

              {/* Popup Menu */}
              {showMenu && (
                <div style={{
                  position: 'absolute',
                  bottom: 50,
                  right: 0,
                  width: 280,
                  background: colors.bgCard,
                  border: `1px solid ${colors.border}`,
                  borderRadius: 16,
                  padding: 16,
                  boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                  zIndex: 50
                }}>
                  <h4 style={{ margin: '0 0 12px', fontSize: 13, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1 }}>Controls</h4>
                  
                  {/* Visuals Toggle */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.textPrimary }}>
                      <PieChart size={16} />
                      <span style={{ fontSize: 14 }}>Auto-Visuals</span>
                    </div>
                    <div 
                      onClick={() => setGenerateVisuals(!generateVisuals)}
                      style={{
                        width: 36, height: 20,
                        background: generateVisuals ? colors.accent : colors.border,
                        borderRadius: 20,
                        position: 'relative',
                        cursor: 'pointer',
                        transition: '0.2s'
                      }}
                    >
                      <div style={{
                        width: 16, height: 16,
                        background: 'white',
                        borderRadius: '50%',
                        position: 'absolute',
                        top: 2,
                        left: generateVisuals ? 18 : 2,
                        transition: '0.2s'
                      }} />
                    </div>
                  </div>

                   {/* Length Selector */}
                   <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: colors.textPrimary, marginBottom: 8 }}>
                      <AlignLeft size={16} />
                      <span style={{ fontSize: 14 }}>Response Length</span>
                    </div>
                    <div style={{ display: 'flex', background: colors.bgPrimary, borderRadius: 8, padding: 4 }}>
                      {(['minimal', 'default', 'extensive'] as ChatResponseLength[]).map(len => (
                        <button
                          key={len}
                          onClick={() => setResponseLength(len)}
                          style={{
                            flex: 1,
                            padding: '6px 0',
                            textAlign: 'center',
                            fontSize: 12,
                            borderRadius: 6,
                            border: 'none',
                            background: responseLength === len ? colors.bgCard : 'transparent',
                            color: responseLength === len ? colors.textPrimary : colors.textMuted,
                            cursor: 'pointer',
                            boxShadow: responseLength === len ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                            textTransform: 'capitalize'
                          }}
                        >
                          {len}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Image Upload (Migrated) */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      width: '100%',
                      padding: '10px',
                      background: colors.bgPrimary,
                      border: `1px dashed ${colors.border}`,
                      borderRadius: 8,
                      color: colors.textSecondary,
                      cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                      fontSize: 14
                    }}
                  >
                    <ImageIcon size={16} />
                    Upload Image to Analyze
                  </button>
                  <input type="file" ref={fileInputRef} style={{ display: 'none' }} accept="image/*" onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      alert(`Image ${file.name} selected for analysis! (Processing logic pending)`)
                      // Future: Upload to API
                      setShowMenu(false)
                    }
                  }} />
                </div>
              )}
            </div>
            
            {/* Send Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              style={{
                width: 40, height: 40,
                borderRadius: '50%',
                background: input.trim() ? colors.accent : colors.border,
                border: 'none',
                color: 'white',
                cursor: input.trim() ? 'pointer' : 'default',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Send size={18} />
            </motion.button>
          </div>
        </div>
      </div>
    </div>
  )
}
