import { useState } from 'react';
import { Terminal, ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StatusBarProps {
  logs: string[];
  onClear: () => void;
  resultsCount: number;
  activeModule: string;
}

export function StatusBar({ logs, onClear, resultsCount, activeModule }: StatusBarProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const latestLog = logs[logs.length - 1] || 'Ready';

  const getLogColor = (log: string) => {
    if (log.includes('Error')) return 'text-red-400';
    if (log.includes('Success')) return 'text-emerald-400';
    if (log.includes('System')) return 'text-cyan-400';
    return 'text-neutral-400';
  };

  return (
    <div className="bg-[#0a0a0a] border-t border-white/5">
      {/* Expandable Console */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 120 }}
            exit={{ height: 0 }}
            className="overflow-hidden border-b border-white/5"
          >
            <div className="h-full overflow-y-auto p-2 custom-scrollbar font-mono text-[10px]">
              {logs.map((log, i) => (
                <div key={i} className={getLogColor(log)}>{log}</div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <div className="h-7 flex items-center justify-between px-3 text-[10px]">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1.5 text-neutral-500 hover:text-white transition-colors"
          >
            <Terminal size={12} className="text-cyan-500" />
            <span className={getLogColor(latestLog)}>
              {latestLog.replace(/\[.*?\]\s*/, '').slice(0, 50)}
              {latestLog.length > 50 ? '...' : ''}
            </span>
            {isExpanded ? <ChevronDown size={10} /> : <ChevronUp size={10} />}
          </button>
          {isExpanded && (
            <button onClick={onClear} className="text-neutral-600 hover:text-red-400">
              <Trash2 size={10} />
            </button>
          )}
        </div>
        
        <div className="flex items-center gap-4 text-neutral-500">
          <span className="text-cyan-500 font-bold">VISNOVA QUANT</span>
          <span>v2.3</span>
          <span className="text-emerald-400">● Online</span>
          <span>Module: {activeModule}</span>
          <span>Rows: {resultsCount}</span>
          <span className="text-neutral-400">Ctrl+Enter to Run</span>
        </div>
      </div>
    </div>
  );
}
