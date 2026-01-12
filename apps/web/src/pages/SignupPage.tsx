import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { Loader2, ArrowRight, AlertTriangle, Lock, Mail, User, Sparkles, Shield, Zap, BarChart3 } from 'lucide-react'

export function SignupPage() {
  const { colors } = useTheme()
  const { register } = useAuth()
  const navigate = useNavigate()
  
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    
    try {
      await register(email, password, name)
      navigate('/dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create account'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const chamferMd = {
    clipPath: 'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)'
  }

  const chamferSm = {
    clipPath: 'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)'
  }

  const features = [
    { icon: Shield, label: 'AI Fraud Detection', desc: 'Real-time protection' },
    { icon: BarChart3, label: 'Smart Analytics', desc: 'Track your finances' },
    { icon: Zap, label: 'Instant Insights', desc: 'Powered by ML' }
  ]

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      backgroundColor: '#030303',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Background */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {/* Primary gradient orb */}
        <motion.div
          animate={{ 
            x: [0, -100, 50, 0],
            y: [0, 80, -50, 0],
            scale: [1, 1.3, 0.8, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: '-10%',
            left: '-10%',
            width: '50vw',
            height: '50vw',
            background: 'radial-gradient(circle, rgba(0,150,255,0.12) 0%, rgba(0,100,200,0.05) 40%, transparent 70%)',
            filter: 'blur(60px)',
            pointerEvents: 'none'
          }}
        />
        {/* Secondary orb */}
        <motion.div
          animate={{ 
            x: [0, 80, -40, 0],
            y: [0, -60, 40, 0],
            scale: [1, 0.9, 1.2, 1]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            bottom: '-20%',
            right: '-15%',
            width: '60vw',
            height: '60vw',
            background: 'radial-gradient(circle, rgba(100,50,255,0.1) 0%, rgba(0,150,255,0.05) 40%, transparent 70%)',
            filter: 'blur(80px)',
            pointerEvents: 'none'
          }}
        />
        {/* Accent orb */}
        <motion.div
          animate={{ 
            scale: [1, 1.5, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: '40%',
            right: '30%',
            width: '20vw',
            height: '20vw',
            background: 'radial-gradient(circle, rgba(0,150,255,0.2) 0%, transparent 60%)',
            filter: 'blur(40px)',
            pointerEvents: 'none'
          }}
        />
        {/* Floating particles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            animate={{ 
              y: [-30, 30, -30],
              x: [-10, 10, -10],
              opacity: [0.2, 0.5, 0.2]
            }}
            transition={{ 
              duration: 5 + i * 0.5, 
              repeat: Infinity, 
              delay: i * 0.3,
              ease: 'easeInOut'
            }}
            style={{
              position: 'absolute',
              left: `${10 + i * 12}%`,
              top: `${15 + (i % 4) * 20}%`,
              width: 3 + i,
              height: 3 + i,
              borderRadius: '50%',
              background: `rgba(0,150,255,${0.4 + i * 0.05})`,
              boxShadow: `0 0 ${8 + i * 3}px rgba(0,150,255,0.6)`,
              pointerEvents: 'none'
            }}
          />
        ))}
        {/* Grid overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)'
        }} />
      </div>

      {/* Left Panel - Branding */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        style={{
          display: 'none',
          width: '45%',
          padding: '60px',
          flexDirection: 'column',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 10
        }}
        className="brand-panel"
      >
        <div style={{ maxWidth: '400px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{
              width: '64px',
              height: '64px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #0096FF 0%, #0066CC 100%)',
              boxShadow: '0 8px 32px rgba(0,150,255,0.4)',
              marginBottom: '40px',
              ...chamferSm
            }}
          >
            <Sparkles style={{ width: 28, height: 28, color: 'white' }} />
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{
              fontSize: '48px',
              fontWeight: 700,
              color: '#ffffff',
              marginBottom: '16px',
              letterSpacing: '-0.03em',
              lineHeight: 1.1
            }}
          >
            Join the Future of{' '}
            <span style={{ 
              background: 'linear-gradient(135deg, #0096FF, #00D4FF)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              Finance
            </span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{
              fontSize: '18px',
              color: 'rgba(255,255,255,0.5)',
              marginBottom: '48px',
              lineHeight: 1.6
            }}
          >
            Experience next-generation financial intelligence with AI-powered insights and fraud protection.
          </motion.p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {features.map((feature, i) => (
              <motion.div
                key={feature.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  padding: '16px 20px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  ...chamferSm
                }}
              >
                <div style={{
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(0,150,255,0.1)',
                  borderRadius: '10px'
                }}>
                  <feature.icon style={{ width: 20, height: 20, color: '#0096FF' }} />
                </div>
                <div>
                  <p style={{ color: '#ffffff', fontWeight: 600, fontSize: '15px' }}>{feature.label}</p>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Right Panel - Form */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 24px',
        position: 'relative',
        zIndex: 10
      }}>
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ width: '100%', maxWidth: '480px' }}
        >
          {/* Glass Card */}
          <div style={{
            background: 'rgba(10,10,10,0.7)',
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: `
              0 0 0 1px rgba(255,255,255,0.05) inset,
              0 20px 50px rgba(0,0,0,0.5),
              0 0 100px rgba(0,150,255,0.1)
            `,
            padding: '56px 48px',
            ...chamferMd
          }}>
            {/* Logo & Header */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              style={{ textAlign: 'center', marginBottom: '40px' }}
            >
              <motion.div
                whileHover={{ scale: 1.05, rotate: -5 }}
                style={{
                  width: '72px',
                  height: '72px',
                  margin: '0 auto 24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'linear-gradient(135deg, #0096FF 0%, #0066CC 100%)',
                  boxShadow: '0 8px 32px rgba(0,150,255,0.4), 0 0 0 1px rgba(255,255,255,0.1) inset',
                  ...chamferSm
                }}
              >
                <Sparkles style={{ width: 32, height: 32, color: 'white' }} />
              </motion.div>
              <h1 style={{ 
                fontSize: '32px', 
                fontWeight: 700, 
                color: '#ffffff', 
                marginBottom: '8px',
                letterSpacing: '-0.03em'
              }}>
                Create Account
              </h1>
              <p style={{ 
                color: 'rgba(255,255,255,0.5)', 
                fontSize: '15px',
                fontWeight: 400
              }}>
                Start your journey with <span style={{ color: '#0096FF', fontWeight: 600 }}>Void</span>
              </p>
            </motion.div>

            {/* Error Banner */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                style={{
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '12px',
                  padding: '14px 18px', 
                  marginBottom: '28px',
                  background: 'rgba(244,63,94,0.1)',
                  border: '1px solid rgba(244,63,94,0.2)',
                  ...chamferSm
                }}
              >
                <AlertTriangle style={{ width: 18, height: 18, color: '#f43f5e', flexShrink: 0 }} />
                <span style={{ color: '#fda4af', fontSize: '14px' }}>{error}</span>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Name Field */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                style={{ position: 'relative' }}
              >
                <div style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(0,150,255,0.1)',
                  borderRadius: '8px'
                }}>
                  <User style={{ width: '18px', height: '18px', color: '#0096FF' }} />
                </div>
                <input
                  type="text"
                  placeholder="Full name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '18px 20px 18px 72px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    ...chamferSm
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = 'rgba(0,150,255,0.5)'
                    e.target.style.background = 'rgba(0,150,255,0.05)'
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.08)'
                    e.target.style.background = 'rgba(255,255,255,0.03)'
                  }}
                />
              </motion.div>

              {/* Email Field */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                style={{ position: 'relative' }}
              >
                <div style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(0,150,255,0.1)',
                  borderRadius: '8px'
                }}>
                  <Mail style={{ width: '18px', height: '18px', color: '#0096FF' }} />
                </div>
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '18px 20px 18px 72px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    ...chamferSm
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = 'rgba(0,150,255,0.5)'
                    e.target.style.background = 'rgba(0,150,255,0.05)'
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.08)'
                    e.target.style.background = 'rgba(255,255,255,0.03)'
                  }}
                />
              </motion.div>

              {/* Password Field */}
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                style={{ position: 'relative' }}
              >
                <div style={{
                  position: 'absolute',
                  left: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(0,150,255,0.1)',
                  borderRadius: '8px'
                }}>
                  <Lock style={{ width: '18px', height: '18px', color: '#0096FF' }} />
                </div>
                <input
                  type="password"
                  placeholder="Create password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={{
                    width: '100%',
                    padding: '18px 20px 18px 72px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#ffffff',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'all 0.3s ease',
                    ...chamferSm
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = 'rgba(0,150,255,0.5)'
                    e.target.style.background = 'rgba(0,150,255,0.05)'
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = 'rgba(255,255,255,0.08)'
                    e.target.style.background = 'rgba(255,255,255,0.03)'
                  }}
                />
              </motion.div>

              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                whileHover={{ scale: 1.02, boxShadow: '0 12px 40px rgba(0,150,255,0.4)' }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                style={{
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '10px',
                  width: '100%', 
                  padding: '18px',
                  marginTop: '12px',
                  background: 'linear-gradient(135deg, #0096FF 0%, #0077CC 100%)',
                  border: 'none',
                  color: '#fff',
                  fontSize: '16px', 
                  fontWeight: 600,
                  cursor: isLoading ? 'wait' : 'pointer',
                  boxShadow: '0 8px 32px rgba(0,150,255,0.3), 0 0 0 1px rgba(255,255,255,0.1) inset',
                  transition: 'all 0.3s ease',
                  ...chamferSm
                }}
              >
                {isLoading ? (
                  <Loader2 style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} />
                ) : (
                  <>
                    Create Account
                    <ArrowRight style={{ width: 18, height: 18 }} />
                  </>
                )}
              </motion.button>
            </form>

            {/* Terms */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              style={{
                marginTop: '24px',
                textAlign: 'center',
                fontSize: '12px',
                color: 'rgba(255,255,255,0.3)',
                lineHeight: 1.6
              }}
            >
              By creating an account, you agree to our Terms of Service and Privacy Policy
            </motion.p>

            {/* Footer */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              style={{ marginTop: '24px', textAlign: 'center' }}
            >
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  style={{ 
                    color: '#0096FF', 
                    fontWeight: 600, 
                    textDecoration: 'none',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => (e.target as HTMLElement).style.textShadow = '0 0 20px rgba(0,150,255,0.5)'}
                  onMouseLeave={e => (e.target as HTMLElement).style.textShadow = 'none'}
                >
                  Sign In
                </Link>
              </p>
            </motion.div>
          </div>

          {/* Brand Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
            style={{
              marginTop: '32px',
              textAlign: 'center',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <div style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 10px #10b981'
            }} />
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', fontWeight: 500 }}>
              256-bit encryption • SOC 2 Compliant
            </span>
          </motion.div>
        </motion.div>
      </div>

      {/* CSS Animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input::placeholder {
          color: rgba(255,255,255,0.3);
        }
        @media (min-width: 1024px) {
          .brand-panel {
            display: flex !important;
          }
        }
      `}</style>
    </div>
  )
}
