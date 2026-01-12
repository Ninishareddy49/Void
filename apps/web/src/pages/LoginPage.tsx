import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { 
  Loader2, 
  ArrowRight, 
  AlertTriangle, 
  Lock, 
  Mail, 
  Sparkles,
  Shield,
  TrendingUp,
  PieChart,
  Wallet,
  Eye,
  EyeOff
} from 'lucide-react'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const cardRef = useRef<HTMLDivElement>(null)
  
  // 3D Tilt Effect - smoother, less violent sensitivity
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [10, -10]), { stiffness: 150, damping: 20 })
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-10, 10]), { stiffness: 150, damping: 20 })

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }
  
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [focusedInput, setFocusedInput] = useState<'email' | 'password' | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to login'
      setError(message)
    } finally {
      setIsLoading(false)
    }
  }

  // Floating icons data
  const floatingIcons = [
    { Icon: Shield, x: '10%', y: '15%', delay: 0, size: 28 },
    { Icon: TrendingUp, x: '85%', y: '20%', delay: 0.5, size: 24 },
    { Icon: PieChart, x: '8%', y: '70%', delay: 1, size: 22 },
    { Icon: Wallet, x: '88%', y: '75%', delay: 1.5, size: 26 },
    { Icon: Sparkles, x: '75%', y: '45%', delay: 2, size: 20 },
  ]

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#030303',
      position: 'relative',
      overflow: 'hidden',
      padding: '40px 20px'
    }}>
      {/* Animated Background */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        <motion.div
          animate={{ 
            x: [0, 150, -100, 0],
            y: [0, -100, 80, 0],
            scale: [1, 1.3, 0.8, 1]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: '-30%',
            right: '-15%',
            width: '80vw',
            height: '80vw',
            background: 'radial-gradient(circle, rgba(0,150,255,0.2) 0%, rgba(0,100,200,0.08) 40%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />
        <motion.div
          animate={{ 
            x: [0, -100, 60, 0],
            y: [0, 80, -60, 0],
            scale: [1, 0.7, 1.2, 1]
          }}
          transition={{ duration: 30, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            bottom: '-40%',
            left: '-25%',
            width: '90vw',
            height: '90vw',
            background: 'radial-gradient(circle, rgba(100,50,255,0.12) 0%, rgba(0,150,255,0.06) 40%, transparent 70%)',
            filter: 'blur(100px)',
          }}
        />
        {/* Grid */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.015) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.015) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 75%)'
        }} />
      </div>

      {/* Floating Icons */}
      {floatingIcons.map(({ Icon, x, y, delay, size }, idx) => (
        <motion.div
          key={idx}
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: [0.2, 0.5, 0.2],
            y: [-15, 15, -15],
          }}
          transition={{ 
            delay,
            duration: 6 + idx,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            color: '#0096FF',
            filter: 'drop-shadow(0 0 20px rgba(0,150,255,0.4))',
            pointerEvents: 'none',
            zIndex: 1
          }}
        >
          <Icon size={size} />
        </motion.div>
      ))}

      {/* Main Content */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '80px',
        position: 'relative',
        zIndex: 10,
        maxWidth: '1100px',
        width: '100%'
      }}>
        
        {/* Left Side - Hero */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          style={{ flex: 1 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, #0096FF 0%, #0066CC 100%)',
              borderRadius: '12px',
              boxShadow: '0 8px 32px rgba(0,150,255,0.4)',
            }}>
              <Sparkles size={26} color="white" />
            </div>
          </div>

          <h1 style={{
            fontSize: '64px',
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1.1,
            marginBottom: '16px',
            background: 'linear-gradient(135deg, #0096FF 0%, #00D4FF 50%, #0096FF 100%)',
            backgroundSize: '200% auto',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Void
          </h1>
          <p style={{
            fontSize: '22px',
            color: 'rgba(255,255,255,0.6)',
            fontWeight: 400,
            lineHeight: 1.5,
            maxWidth: '400px',
            marginBottom: '8px'
          }}>
            A place to manage all your finances.
          </p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '18px' }}>
            Smart. Secure. Simple.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
            {['AI-Powered Insights', 'Fraud Detection', 'Real-time Analytics'].map((feature) => (
              <div
                key={feature}
                style={{
                  padding: '10px 18px',
                  background: 'rgba(0,150,255,0.08)',
                  border: '1px solid rgba(0,150,255,0.2)',
                  borderRadius: '24px',
                  color: '#0096FF',
                  fontSize: '13px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#0096FF',
                  boxShadow: '0 0 8px #0096FF'
                }} />
                {feature}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Side - Login Card with 3D Tilt */}
        <div style={{ perspective: '1000px', width: '420px', flexShrink: 0 }}>
          <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              width: '100%',
              background: 'rgba(12,12,12,0.9)',
              backdropFilter: 'blur(40px)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '20px',
              padding: '48px 40px',
              boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
              transformStyle: 'preserve-3d',
              rotateX,
              rotateY,
            }}
          >
          <div style={{ marginBottom: '32px', textAlign: 'center' }}>
            <h2 style={{ fontSize: '26px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
              Welcome back
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '14px' }}>
              Sign in to your account
            </p>
          </div>

          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '14px 18px', marginBottom: '24px',
              background: 'rgba(244,63,94,0.1)',
              border: '1px solid rgba(244,63,94,0.3)',
              borderRadius: '12px'
            }}>
              <AlertTriangle style={{ width: 18, height: 18, color: '#f43f5e' }} />
              <span style={{ color: '#fda4af', fontSize: '14px' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Email Input with Animated Glow */}
            <div style={{ position: 'relative' }}>
              {/* Animated glow overlay - sits behind input, doesn't block clicks */}
              <motion.div
                animate={{
                  boxShadow: focusedInput === 'email' 
                    ? '0 0 30px rgba(0,150,255,0.3), 0 0 60px rgba(0,150,255,0.15), inset 0 0 20px rgba(0,150,255,0.05)'
                    : '0 0 0 rgba(0,150,255,0)',
                  borderColor: focusedInput === 'email' 
                    ? 'rgba(0,150,255,0.6)' 
                    : 'rgba(255,255,255,0.1)'
                }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '12px',
                  border: '2px solid rgba(255,255,255,0.1)',
                  background: focusedInput === 'email' ? 'rgba(0,150,255,0.03)' : 'transparent',
                  pointerEvents: 'none',
                  zIndex: 0
                }}
              />
              {/* Icon */}
              <Mail style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: 20,
                height: 20,
                color: '#0096FF',
                pointerEvents: 'none',
                zIndex: 2
              }} />
              {/* Actual input - on top */}
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setFocusedInput('email')}
                onBlur={() => setFocusedInput(null)}
                required
                style={{
                  position: 'relative',
                  zIndex: 1,
                  width: '100%',
                  padding: '16px 16px 16px 52px',
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '15px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Password Input with Animated Glow */}
            <div style={{ position: 'relative' }}>
              {/* Animated glow overlay - sits behind input, doesn't block clicks */}
              <motion.div
                animate={{
                  boxShadow: focusedInput === 'password' 
                    ? '0 0 30px rgba(0,150,255,0.3), 0 0 60px rgba(0,150,255,0.15), inset 0 0 20px rgba(0,150,255,0.05)'
                    : '0 0 0 rgba(0,150,255,0)',
                  borderColor: focusedInput === 'password' 
                    ? 'rgba(0,150,255,0.6)' 
                    : 'rgba(255,255,255,0.1)'
                }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '12px',
                  border: '2px solid rgba(255,255,255,0.1)',
                  background: focusedInput === 'password' ? 'rgba(0,150,255,0.03)' : 'transparent',
                  pointerEvents: 'none',
                  zIndex: 0
                }}
              />
              {/* Icon */}
              <Lock style={{
                position: 'absolute',
                left: '16px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: 20,
                height: 20,
                color: '#0096FF',
                pointerEvents: 'none',
                zIndex: 2
              }} />
              {/* Actual input - on top */}
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setFocusedInput('password')}
                onBlur={() => setFocusedInput(null)}
                required
                style={{
                  position: 'relative',
                  zIndex: 1,
                  width: '100%',
                  padding: '16px 48px 16px 52px',
                  background: 'transparent',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: '15px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              {/* Show/hide password button */}
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '16px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'rgba(255,255,255,0.4)',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 3
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center', 
                gap: '10px',
                width: '100%', 
                padding: '16px',
                marginTop: '8px',
                background: 'linear-gradient(135deg, #0096FF 0%, #0077CC 100%)',
                border: 'none',
                borderRadius: '12px',
                color: '#fff',
                fontSize: '16px', 
                fontWeight: 600,
                cursor: isLoading ? 'wait' : 'pointer',
                boxShadow: '0 8px 32px rgba(0,150,255,0.3)',
              }}
            >
              {isLoading ? (
                <Loader2 style={{ width: 20, height: 20, animation: 'spin 1s linear infinite' }} />
              ) : (
                <>
                  Sign In
                  <ArrowRight style={{ width: 18, height: 18 }} />
                </>
              )}
            </motion.button>
          </form>

          <div style={{ marginTop: '28px', textAlign: 'center' }}>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>
              Don't have an account?{' '}
              <Link to="/signup" style={{ color: '#0096FF', fontWeight: 600, textDecoration: 'none' }}>
                Create Account
              </Link>
            </p>
          </div>
        </motion.div>
        </div>
      </div>

      {/* Footer Badge */}
      <div style={{
        position: 'absolute',
        bottom: '32px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        zIndex: 10
      }}>
        <div style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: '#10b981',
          boxShadow: '0 0 10px #10b981'
        }} />
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', fontWeight: 500 }}>
          Secured with 256-bit encryption
        </span>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input::placeholder {
          color: rgba(255,255,255,0.3);
        }
      `}</style>
    </div>
  )
}

