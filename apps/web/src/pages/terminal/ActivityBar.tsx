import { TrendingUp, Landmark, Calculator, PiggyBank, Settings, Terminal, Code2 } from 'lucide-react';

type ModuleType = 'SIP' | 'LOAN' | 'TAX' | 'RETIREMENT';

interface ActivityBarProps {
  activeModule: ModuleType;
  onModuleChange: (module: ModuleType) => void;
  onToggleInspector: () => void;
  onToggleConsole: () => void;
}

const MODULES: { id: ModuleType; icon: typeof TrendingUp; label: string; color: string }[] = [
  { id: 'SIP', icon: TrendingUp, label: 'Wealth Lab', color: 'text-emerald-400' },
  { id: 'LOAN', icon: Landmark, label: 'Debt Manager', color: 'text-orange-400' },
  { id: 'TAX', icon: Calculator, label: 'Tax Sandbox', color: 'text-purple-400' },
  { id: 'RETIREMENT', icon: PiggyBank, label: 'Retire Planner', color: 'text-cyan-400' },
];

export function ActivityBar({ activeModule, onModuleChange, onToggleInspector, onToggleConsole }: ActivityBarProps) {
  return (
    <div className="w-14 bg-[#0a0a0a] border-r border-white/5 flex flex-col items-center py-3 gap-1">
      {/* Logo */}
      <div className="w-10 h-10 bg-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-sm mb-4 border border-cyan-500/30">
        VQ
      </div>

      {/* Module Icons */}
      <div className="flex flex-col gap-1">
        {MODULES.map(mod => (
          <button
            key={mod.id}
            onClick={() => onModuleChange(mod.id)}
            className={`w-10 h-10 flex items-center justify-center transition-all relative group ${
              activeModule === mod.id 
                ? 'bg-white/10 text-white' 
                : 'text-neutral-500 hover:text-white hover:bg-white/5'
            }`}
            title={mod.label}
          >
            <mod.icon size={20} className={activeModule === mod.id ? mod.color : ''} />
            {activeModule === mod.id && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-cyan-400" />
            )}
            {/* Tooltip */}
            <div className="absolute left-12 bg-neutral-900 border border-white/10 px-2 py-1 text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
              {mod.label}
            </div>
          </button>
        ))}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Toggle Panels */}
      <div className="flex flex-col gap-1 mb-2">
        <button
          onClick={onToggleInspector}
          className="w-10 h-10 flex items-center justify-center text-neutral-500 hover:text-white hover:bg-white/5 transition-all"
          title="Toggle Variable Inspector"
        >
          <Code2 size={18} />
        </button>
        <button
          onClick={onToggleConsole}
          className="w-10 h-10 flex items-center justify-center text-neutral-500 hover:text-white hover:bg-white/5 transition-all"
          title="Toggle Console"
        >
          <Terminal size={18} />
        </button>
      </div>

      {/* Settings */}
      <button
        className="w-10 h-10 flex items-center justify-center text-neutral-500 hover:text-white hover:bg-white/5 transition-all"
        title="Settings"
      >
        <Settings size={18} />
      </button>
    </div>
  );
}
