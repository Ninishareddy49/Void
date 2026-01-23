import { useTerminalStore } from './useTerminalStore';
import { WealthApp } from './apps/WealthApp';
import { AIPanel } from './apps/AIPanel';
import { 
  TrendingUp, PiggyBank, Landmark, Settings, Command
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useTheme } from '../../context/ThemeContext';

export function TerminalLayout() {
  const { activeApp, setActiveApp, isSidebarOpen, toggleAI } = useTerminalStore();
  
  return (
    <div className="h-full w-full bg-[#09090b] text-white flex overflow-hidden font-sans">
       {/* ACTIVITY BAR (VS Code Style) */}
       <div className="w-16 flex-shrink-0 bg-black border-r border-white/10 flex flex-col items-center py-4 gap-6 z-20">
           <div className="mb-4">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center text-cyan-400 font-bold border border-cyan-500/30">
                 VN
              </div>
           </div>
           
           <NavIcon icon={TrendingUp} active={activeApp === 'WEALTH'} onClick={() => setActiveApp('WEALTH')} tooltip="Wealth Lab" />
           <NavIcon icon={Landmark} active={activeApp === 'DEBT'} onClick={() => setActiveApp('DEBT')} tooltip="Debt Manager" />
           <NavIcon icon={PiggyBank} active={activeApp === 'TAX'} onClick={() => setActiveApp('TAX')} tooltip="Tax Sandbox" />
           
           <div className="mt-auto flex flex-col gap-6">
               <NavIcon icon={Command} active={false} onClick={toggleAI} tooltip="AI Copilot" color="text-purple-400" />
               <NavIcon icon={Settings} active={false} onClick={() => {}} tooltip="Settings" />
           </div>
       </div>

       {/* WORKBENCH */}
       <div className="flex-1 flex flex-col min-w-0 bg-[#0c0c0e]">
           {/* Top Bar */}
           <div className="h-12 border-b border-white/10 flex items-center px-4 bg-black/20 justify-between">
              <div className="flex items-center gap-2 text-sm text-neutral-400">
                  <span className="text-cyan-400 font-semibold">Visnova Terminal</span>
                  <span>/</span>
                  <span>{activeApp === 'WEALTH' ? 'Wealth_Lab.tsx' : activeApp === 'DEBT' ? 'Debt_Manager.tsx' : 'Tax_Sandbox.tsx'}</span>
              </div>
              <div className="flex items-center gap-3">
                 <div className="px-3 py-1.5 bg-black/40 border border-white/5 rounded-md text-xs text-neutral-500 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    System Online
                 </div>
              </div>
           </div>

           {/* Main Content Area */}
           <div className="flex-1 flex overflow-hidden relative">
               <div className="flex-1 relative z-0">
                   {activeApp === 'WEALTH' && <WealthApp />}
                   {activeApp === 'DEBT' && <div className="p-8 text-neutral-500 flex items-center justify-center h-full">Debt Manager (Coming Soon in v2)</div>}
                   {activeApp === 'TAX' && <div className="p-8 text-neutral-500 flex items-center justify-center h-full">Tax Sandbox (Coming Soon in v2)</div>}
               </div>

               {/* Right Panel (AI) */}
               <AIPanel />
           </div>
       </div>
    </div>
  )
}

interface NavIconProps {
    icon: React.ElementType;
    active: boolean;
    onClick: () => void;
    tooltip: string;
    color?: string;
}

function NavIcon({ icon: Icon, active, onClick, tooltip, color }: NavIconProps) {
    return (
        <button 
           onClick={onClick}
           className={cn(
             "w-10 h-10 rounded-lg flex items-center justify-center transition-all relative group",
             active ? "bg-white/10 text-white" : "text-neutral-500 hover:text-white hover:bg-white/5"
           )}
        >
           <Icon size={20} className={color} />
           {/* Tooltip */}
           <div className="absolute left-[120%] bg-neutral-900 border border-white/10 px-2 py-1 rounded text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50">
               {tooltip}
           </div>
           {/* Active Indicator */}
           {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-cyan-400 rounded-r-full" />}
        </button>
    )
}
