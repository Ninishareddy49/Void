import { Terminal, Trash2 } from 'lucide-react';
import { useRef, useEffect } from 'react';

interface ConsolePanelProps {
  logs: string[];
  onClear: () => void;
}

export function ConsolePanel({ logs, onClear }: ConsolePanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="h-32 border-t border-white/5 bg-[#0a0a0a] flex flex-col">
      <div className="h-7 bg-black/40 border-b border-white/5 flex items-center justify-between px-3 text-[10px]">
        <div className="flex items-center gap-2 text-neutral-400 uppercase tracking-wider font-semibold">
          <Terminal size={12} className="text-emerald-400" />
          Console
          <span className="text-neutral-600">({logs.length})</span>
        </div>
        <button 
          onClick={onClear}
          className="text-neutral-500 hover:text-white transition-colors"
          title="Clear Console"
        >
          <Trash2 size={12} />
        </button>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-auto custom-scrollbar p-2 font-mono text-[11px]">
        {logs.map((log, i) => (
          <div 
            key={i} 
            className={`py-0.5 ${
              log.includes('Error') ? 'text-red-400' : 
              log.includes('Success') ? 'text-emerald-400' : 
              log.includes('System') ? 'text-cyan-400' : 
              'text-neutral-400'
            }`}
          >
            {log}
          </div>
        ))}
      </div>
    </div>
  );
}
