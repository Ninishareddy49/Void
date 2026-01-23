import { X, Activity, MapPin, Globe, CreditCard } from 'lucide-react';
import { useFraudStore } from './fraudStore';
import { NetworkGraph } from './NetworkGraph';
import { VelocityMatrix } from './VelocityMatrix';

export function InvestigationBlade({ alertId }: { alertId: string }) {
  const { alerts, selectAlert } = useFraudStore();
  const alert = alerts.find(a => a.id === alertId);

  if (!alert) return null;

  return (
    <div className="flex flex-col h-full w-full bg-[#0A0A0A] overflow-hidden">
      {/* Header - Fixed */}
      <header className="shrink-0 h-14 border-b border-[#1a1a1a] flex items-center justify-between px-4 bg-[#0A0A0A]">
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-gray-200 flex items-center gap-2 truncate">
            Investigation #{alert.id.slice(-4)}
            <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 text-[10px] border border-red-500/20 shrink-0">
              CRITICAL
            </span>
          </h2>
          <p className="text-[11px] text-gray-500 font-mono truncate">Assigned to: Unassigned</p>
        </div>
        <button onClick={() => selectAlert(null)} className="text-gray-500 hover:text-white shrink-0 ml-2">
          <X size={16} />
        </button>
      </header>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="p-4 space-y-5">
          
          {/* 1. Network Graph */}
          <section className="w-full">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Activity size={12} /> Network Topology
            </h3>
            <div className="w-full">
              <NetworkGraph data={alert.networkGraph} />
            </div>
          </section>

          {/* 2. Velocity Matrix */}
          <section className="w-full">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Activity size={12} /> Velocity Matrix
            </h3>
            <div className="w-full overflow-x-auto">
              <VelocityMatrix data={alert.velocityMatrix} />
            </div>
          </section>

          {/* 3. Geo Intelligence */}
          <section className="w-full">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Globe size={12} /> Geo Intelligence
            </h3>
            <div className="space-y-2 text-xs">
               <div className="flex justify-between items-center p-2 bg-[#0f0f0f] rounded border border-[#1a1a1a]">
                 <div className="flex items-center gap-2 text-gray-400 shrink-0">
                   <MapPin size={12} /> Billing
                 </div>
                 <span className="text-gray-200 truncate ml-2">Mumbai, MH (IN)</span>
               </div>
               <div className="flex justify-between items-center p-2 bg-[#0f0f0f] rounded border border-[#1a1a1a]">
                 <div className="flex items-center gap-2 text-gray-400 shrink-0">
                   <MapPin size={12} /> Device IP
                 </div>
                 <span className="text-orange-400 truncate ml-2">Lagos, NG (Proxy)</span>
               </div>
               <div className="flex justify-between items-center p-2 bg-[#0f0f0f] rounded border border-[#1a1a1a]">
                 <div className="flex items-center gap-2 text-gray-400 shrink-0">
                   <CreditCard size={12} /> BIN
                 </div>
                 <span className="text-gray-200 truncate ml-2">India (IN)</span>
               </div>
            </div>
          </section>

        </div>
      </div>

      {/* Action Footer - Fixed */}
      <footer className="shrink-0 p-3 border-t border-[#1a1a1a] bg-[#0A0A0A] flex gap-2">
        <button className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold rounded transition-colors border border-white/10">
          Dismiss
        </button>
        <button className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded shadow-lg shadow-red-900/20 transition-colors">
          Block User
        </button>
      </footer>
    </div>
  );
}
