import { Play, AlertCircle, Activity, BarChart3, Zap, Download, FileSpreadsheet, Save, FolderOpen } from 'lucide-react';
import { motion } from 'framer-motion';

interface ControlDeckProps {
  onRun: () => void;
  isRunning: boolean;
  error: string | null;
  activeModule?: string;
  onExportCSV?: () => void;
  onSensitivity?: () => void;
  onMonteCarlo?: () => void;
  onSave?: () => void;
  onLoad?: () => void;
  savedCount?: number;
}

const MODULE_LABELS: Record<string, { name: string; color: string }> = {
  SIP: { name: 'Wealth Lab', color: 'text-emerald-400' },
  LOAN: { name: 'Debt Manager', color: 'text-orange-400' },
  TAX: { name: 'Tax Sandbox', color: 'text-purple-400' },
  RETIREMENT: { name: 'Retire Planner', color: 'text-cyan-400' },
};

export function ControlDeck({ 
  onRun, 
  isRunning, 
  error, 
  activeModule = 'SIP',
  onExportCSV,
  onSensitivity,
  onMonteCarlo,
  onSave,
  onLoad,
  savedCount = 0
}: ControlDeckProps) {
  const moduleInfo = MODULE_LABELS[activeModule] || MODULE_LABELS.SIP;

  return (
    <div className="h-12 bg-[#0a0a0a] border-b border-white/5 flex items-center justify-between px-4">
      {/* Left: Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-cyan-500/20 flex items-center justify-center text-cyan-400">
          <Activity size={18} />
        </div>
        <div>
          <h1 className="text-sm font-bold text-white flex items-center gap-2">
            Quantitative Terminal
            <span className={`text-xs font-normal px-2 py-0.5 bg-white/5 ${moduleInfo.color}`}>
              {moduleInfo.name}
            </span>
          </h1>
          <p className="text-[10px] text-neutral-500">Financial Modeling Sandbox</p>
        </div>
      </div>

      {/* Center: Error Display */}
      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-4 py-1.5 bg-red-500/10 border border-red-500/30 text-red-400 text-xs"
        >
          <AlertCircle size={14} />
          <span className="max-w-xs truncate">{error}</span>
        </motion.div>
      )}

      {/* Right: Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Save/Load */}
        <button 
          onClick={onSave}
          className="flex items-center gap-1.5 px-2 py-1.5 bg-white/5 border border-white/10 text-neutral-400 text-[11px] hover:bg-white/10 hover:text-white transition-colors"
          title="Save Scenario"
        >
          <Save size={14} />
        </button>
        <button 
          onClick={onLoad}
          className="flex items-center gap-1.5 px-2 py-1.5 bg-white/5 border border-white/10 text-neutral-400 text-[11px] hover:bg-white/10 hover:text-white transition-colors relative"
          title="Load Saved Scenarios"
        >
          <FolderOpen size={14} />
          {savedCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-500 text-[9px] flex items-center justify-center font-bold">
              {savedCount}
            </span>
          )}
        </button>
        
        <div className="w-px h-6 bg-white/10 mx-1" />
        
        {/* Export */}
        <button 
          onClick={onExportCSV}
          className="flex items-center gap-1.5 px-2 py-1.5 bg-white/5 border border-white/10 text-neutral-400 text-[11px] hover:bg-white/10 hover:text-white transition-colors"
          title="Export to CSV"
        >
          <FileSpreadsheet size={14} />
        </button>
        <button 
          className="flex items-center gap-1.5 px-2 py-1.5 bg-white/5 border border-white/10 text-neutral-400 text-[11px] hover:bg-white/10 hover:text-white transition-colors"
          title="Download PDF (Coming Soon)"
        >
          <Download size={14} />
        </button>
        
        <div className="w-px h-6 bg-white/10 mx-1" />
        
        {/* Analysis */}
        <button 
          onClick={onSensitivity}
          className="flex items-center gap-2 px-3 py-1.5 bg-purple-500/20 border border-purple-500/30 text-purple-400 text-xs hover:bg-purple-500/30 transition-colors"
          title="Run Sensitivity Analysis"
        >
          <BarChart3 size={14} />
          Sensitivity
        </button>
        <button 
          onClick={onMonteCarlo}
          className="flex items-center gap-2 px-3 py-1.5 bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs hover:bg-yellow-500/30 transition-colors"
          title="Run Monte Carlo Simulation"
        >
          <Zap size={14} />
          Monte Carlo
        </button>
        
        {/* Run */}
        <motion.button 
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onRun}
          disabled={isRunning}
          className="flex items-center gap-2 px-4 py-1.5 bg-cyan-600 text-white text-xs font-semibold hover:bg-cyan-500 transition-colors disabled:opacity-50"
        >
          <Play size={14} fill="currentColor" />
          {isRunning ? 'Running...' : 'Run Model'}
        </motion.button>
      </div>
    </div>
  );
}
