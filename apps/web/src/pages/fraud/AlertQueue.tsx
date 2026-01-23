import { useRef, useEffect, useState } from 'react';
import { useFraudStore } from './fraudStore';
import { AlertCircle, Clock, MoreHorizontal, ArrowRight } from 'lucide-react';

const RiskBadge = ({ score }: { score: number }) => {
  const getColor = (s: number) => {
    if (s >= 90) return 'text-red-500 bg-red-500/10 border-red-500/20';
    if (s >= 70) return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
    if (s >= 40) return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    return 'text-green-500 bg-green-500/10 border-green-500/20';
  };
  
  return (
    <div className={`
      px-2 py-0.5 rounded text-[10px] font-bold border w-12 text-center
      ${getColor(score)}
    `}>
      {score}
    </div>
  );
};

// Mini Sparkline SVG
const Sparkline = ({ data }: { data: number[] }) => {
  const max = Math.max(...data, 1);
  const points = data.map((d, i) => `${i * 4},${16 - (d / max) * 16}`).join(' ');
  return (
    <svg width="48" height="16" className="opacity-50 group-hover:opacity-100 transition-opacity">
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.5" className="text-cyan-400" />
    </svg>
  );
};

export function AlertQueue() {
  const { alerts, selectAlert, selectedAlert } = useFraudStore();
  const listRef = useRef<HTMLDivElement>(null);
  
  // Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedAlert && alerts.length > 0) {
        selectAlert(alerts[0].id);
        return;
      }

      const currentIndex = alerts.findIndex(a => a.id === selectedAlert);
      
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = alerts[Math.min(alerts.length - 1, currentIndex + 1)];
        selectAlert(next.id);
        // Auto-scroll
        document.getElementById(next.id)?.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = alerts[Math.max(0, currentIndex - 1)];
        selectAlert(prev.id);
        document.getElementById(prev.id)?.scrollIntoView({ block: 'nearest' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [alerts, selectedAlert, selectAlert]);

  return (
    <div className="flex flex-col h-full bg-[#050505]">
      {/* Grid Header */}
      <div className="h-10 border-b border-[#1a1a1a] flex items-center px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider sticky top-0 bg-[#050505] z-10">
        <div className="w-20">Risk</div>
        <div className="w-32">Timestamp</div>
        <div className="flex-1">User & Merchant</div>
        <div className="w-24 text-right">Amount</div>
        <div className="w-24 pl-4">Velocity</div>
        <div className="w-10"></div>
      </div>

      {/* Virtualized-like List */}
      <div ref={listRef} className="flex-1 overflow-y-auto custom-scrollbar">
        {alerts.map((alert) => (
          <div 
            key={alert.id}
            id={alert.id}
            onClick={() => selectAlert(alert.id)}
            className={`
              group flex items-center px-4 py-2 border-b border-[#1a1a1a] cursor-pointer transition-all duration-75
              ${selectedAlert === alert.id 
                ? 'bg-blue-600/10 border-l-2 border-l-blue-500' // Selected State
                : 'hover:bg-[#0f0f0f] border-l-2 border-l-transparent'}
            `}
          >
            {/* Risk Score */}
            <div className="w-20">
              <RiskBadge score={alert.riskScore} />
            </div>

            {/* Timestamp */}
            <div className="w-32 text-xs text-gray-500 font-mono">
              {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0 pr-4">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium truncate ${selectedAlert === alert.id ? 'text-blue-100' : 'text-gray-200'}`}>
                  {alert.user.email}
                </span>
                <ArrowRight size={12} className="text-gray-600" />
                <span className="text-sm text-gray-400 truncate">{alert.merchant}</span>
              </div>
            </div>

            {/* Amount */}
            <div className="w-24 text-right font-mono text-sm text-gray-300">
              ₹{alert.amount.toLocaleString()}
            </div>

            {/* Velocity Sparkline */}
            <div className="w-24 pl-4 h-full flex items-center">
              <Sparkline data={alert.velocity} />
            </div>
            
            {/* Actions (visible on hover/select) */}
            <div className="w-10 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
              <button className="p-1 hover:bg-white/10 rounded">
                <MoreHorizontal size={14} className="text-gray-400" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
