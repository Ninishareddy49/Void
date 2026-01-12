import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  ArrowRight, 
  Shield, 
  TrendingUp, 
  Zap,
  Lock,
  Sparkles,
  Play,
  ChevronRight
} from 'lucide-react'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#030303] overflow-hidden" style={{ padding: '0' }}>
      {/* Ambient Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-200px] right-[-200px] w-[900px] h-[900px]">
          <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,_rgba(0,150,255,0.12)_0%,_transparent_60%)] blur-[120px]" />
        </div>
        <div className="absolute bottom-[-300px] left-[-200px] w-[800px] h-[800px]">
          <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,_rgba(0,150,255,0.08)_0%,_transparent_60%)] blur-[100px]" />
        </div>
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0, 150, 255, 0.4) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0, 150, 255, 0.4) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px'
          }}
        />
      </div>

      {/* Navigation */}
      <nav style={{ position: 'relative', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 48px' }}>
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-4"
        >
          <div 
            className="w-12 h-12 bg-gradient-to-br from-cyan-400 via-cyan-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-cyan-500/30"
            style={{
              clipPath: 'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)'
            }}
          >
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Void</span>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-4"
        >
          <Link 
            to="/dashboard" 
            className="px-5 py-2.5 text-white/60 hover:text-white font-medium transition-colors"
          >
            Sign In
          </Link>
          <Link 
            to="/dashboard" 
            className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-semibold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all duration-300 hover:-translate-y-0.5"
            style={{
              clipPath: 'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)'
            }}
          >
            Get Started
          </Link>
        </motion.div>
      </nav>

      {/* Hero Section */}
      <main style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 48px 96px 48px' }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center max-w-5xl"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="backdrop-blur-sm"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px',
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0, 150, 255, 0.2)',
              color: '#0096FF', fontSize: '14px', fontWeight: 500, marginBottom: '48px',
              clipPath: 'polygon(12px 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0 50%)'
            }}
          >
            <Zap style={{ width: 16, height: 16 }} />
            <span>Next-Gen FinTech Intelligence Platform</span>
            <ChevronRight style={{ width: 16, height: 16, opacity: 0.5 }} />
          </motion.div>

          {/* Main Heading */}
          <h1 className="text-7xl md:text-[90px] font-extrabold text-white mb-8 leading-[0.95] tracking-tight">
            Your Financial Future,
            <br />
            <span className="text-gradient-animated">Intelligently Designed</span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-white/50 mb-16 max-w-3xl mx-auto leading-relaxed">
            Experience cutting-edge ML-powered insights, real-time fraud detection, 
            and blockchain-verified transparency — all in one powerful platform.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
            <Link
              to="/dashboard"
              className="group"
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 40px',
                background: 'linear-gradient(90deg, #0096FF 0%, #0077CC 100%)',
                color: 'white', fontWeight: 600, fontSize: '18px',
                boxShadow: '0 10px 15px -3px rgba(0, 150, 255, 0.25)',
                transition: 'all 0.3s ease',
                clipPath: 'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)'
              }}
            >
              Launch Dashboard
              <ArrowRight style={{ width: 20, height: 20 }} />
            </Link>
            <button 
              className="group"
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 40px',
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                color: 'white', fontWeight: 500,
                transition: 'all 0.3s ease',
                clipPath: 'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)'
              }}
            >
              <div 
                style={{
                  width: 32, height: 32, background: 'rgba(0, 150, 255, 0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  clipPath: 'polygon(6px 0, calc(100% - 6px) 0, 100% 6px, 100% calc(100% - 6px), calc(100% - 6px) 100%, 6px 100%, 0 calc(100% - 6px), 0 6px)'
                }}
              >
                <Play style={{ width: 16, height: 16, color: '#0096FF' }} fill="currentColor" />
              </div>
              <span>Watch Demo</span>
            </button>
          </div>
        </motion.div>



        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.7 }}
          style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
            gap: '24px', 
            marginTop: '128px', 
            maxWidth: '1152px', 
            width: '100%' 
          }}
        >
          <FeatureCard
            icon={<Shield style={{ width: 24, height: 24 }} />}
            title="Fraud Detection"
            description="ML-powered real-time fraud detection with explainable AI decisions and instant alerts"
            delay={0.6}
          />
          <FeatureCard
            icon={<TrendingUp style={{ width: 24, height: 24 }} />}
            title="Smart Analytics"
            description="Behavioral credit scoring and personalized financial insights powered by advanced ML"
            delay={0.7}
            featured
          />
          <FeatureCard
            icon={<Lock style={{ width: 24, height: 24 }} />}
            title="Blockchain Audit"
            description="Immutable audit trails for complete financial transparency and regulatory compliance"
            delay={0.8}
          />
        </motion.div>

        {/* Stats Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            alignItems: 'center', 
            justifyContent: 'center', 
            gap: '80px', 
            marginTop: '112px' 
          }}
        >
          <StatItem value="99.9%" label="Fraud Detection" />
          <div style={{ width: '1px', height: '64px', background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.1), transparent)' }} className="hidden md:block" />
          <StatItem value="<50ms" label="Processing Time" />
          <div style={{ width: '1px', height: '64px', background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.1), transparent)' }} className="hidden md:block" />
          <StatItem value="100%" label="Audit Transparency" />
        </motion.div>
      </main>
    </div>
  )
}

function FeatureCard({ 
  icon, 
  title, 
  description, 
  delay,
  featured
}: { 
  icon: React.ReactNode
  title: string
  description: string
  delay: number
  featured?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`group relative p-8 transition-all duration-300 cursor-pointer ${
        featured 
          ? 'bg-gradient-to-b from-cyan-500/10 to-transparent border border-cyan-500/20 hover:border-cyan-500/40' 
          : 'bg-white/[0.02] border border-white/[0.04] hover:border-cyan-500/20 hover:bg-white/[0.04]'
      }`}
      style={{
        clipPath: 'polygon(20px 0, calc(100% - 20px) 0, 100% 20px, 100% calc(100% - 20px), calc(100% - 20px) 100%, 20px 100%, 0 calc(100% - 20px), 0 20px)'
      }}
    >
      <div className="relative">
        <div 
          className={`w-14 h-14 flex items-center justify-center mb-6 ${
            featured 
              ? 'bg-cyan-500/20 text-cyan-400' 
              : 'bg-white/[0.05] text-white/60 group-hover:text-cyan-400 group-hover:bg-cyan-500/10'
          } transition-all duration-300`}
          style={{
            clipPath: 'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)'
          }}
        >
          {icon}
        </div>
        <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>
        <p className="text-white/50 leading-relaxed">{description}</p>
      </div>
    </motion.div>
  )
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <div className="text-5xl md:text-6xl font-bold text-gradient mb-3 tracking-tight">{value}</div>
      <div className="text-white/40 text-sm font-medium tracking-wider uppercase">{label}</div>
    </div>
  )
}
