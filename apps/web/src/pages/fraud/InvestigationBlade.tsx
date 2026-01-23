import { X, Shield, MapPin, Globe, CreditCard, Activity } from 'lucide-react';
import { useFraudStore } from './fraudStore';

// Mock Network Visualizer (Canvas placeholder)
const NetworkGraph = () => {
  return (
    <div className="h-64 w-full bg-[#030303] border border-[#1a1a1a] rounded relative overflow-hidden flex items-center justify-center group">
      {/* Grid Background */}
      <div className="absolute inset-0" style={{ 
        backgroundImage: 'linear-gradient(#1a1a1a 1px, transparent 1px), linear-gradient(90deg, #1a1a1a 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        opacity: 0.3
      }} />
      
      {/* Mock Nodes */}
      <div className="relative z-10 text-center animate-pulse">
        <div className="w-12 h-12 bg-blue-500/20 rounded-full border border-blue-500 flex items-center justify-center mx-auto mb-2">
           <Shield size={20} className="text-blue-400" />
        </div>
        <p className="text-[10px] text-blue-400 font-mono">CONNECTING NODES...</p>
      </div>
      
      {/* Overlay Description */}
      <div className="absolute bottom-2 left-2 text-[10px] text-gray-600 bg-black/80 px-2 py-1 rounded">
        Graph: 3 Connected Devices (2% Link)
      </div>
    </div>
  );
};

export function InvestigationBlade({ alertId }: { alertId: string }) {
  const { alerts, selectAlert } = useFraudStore();
  const alert = alerts.find(a => a.id === alertId);

  if (!alert) return null;

  return (
    <div className="flex flex-col h-full bg-[#0A0A0A]">
      {/* Header */}
      <div className="h-14 border-b border-[#1a1a1a] flex items-center justify-between px-6 bg-[#0A0A0A]">
        <div>
          <h2 className="text-sm font-bold text-gray-200 flex items-center gap-2">
            Investigation #{alert.id.slice(-4)}
            <span className="px-1.5 py-0.5 rounded bg-red-500/10 text-red-500 text-[10px] border border-red-500/20">
              CRITICAL
            </span>
          </h2>
          <p className="text-[11px] text-gray-500 font-mono mt-0.5">Assigned to: Unassigned</p>
        </div>
        <button onClick={() => selectAlert(null)} className="text-gray-500 hover:text-white">
          <X size={16} />
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
        
        {/* 1. Network Graph */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-2">
              <Activity size={12} /> Network Topology
            </h3>
            <span className="text-[10px] text-blue-400 cursor-pointer hover:underline">Expand View</span>
          </div>
          <NetworkGraph />
        </section>

        {/* 2. Velocity Matrix */}
        <section>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Activity size={12} /> Velocity Matrix
          </h3>
          <div className="grid grid-cols-3 gap-px bg-[#1a1a1a] border border-[#1a1a1a] rounded overflow-hidden">
            {['1 Hour', '24 Hours', '7 Days'].map(label => (
              <div key={label} className="bg-[#0f0f0f] p-3 text-center">
                <div className="text-[10px] text-gray-500 mb-1">{label}</div>
                <div className="text-lg font-mono text-gray-200">
                  {Math.floor(Math.random() * 20)} 
                  <span className="text-[10px] text-gray-600 ml-1">txn</span>
                </div>
              </div>
            ))}
            {['Avg Amount', 'Max Amount', 'Devices'].map(label => (
              <div key={label} className="bg-[#0f0f0f] p-3 text-center">
                <div className="text-[10px] text-gray-500 mb-1">{label}</div>
                <div className="text-sm font-mono text-gray-300">
                  {label === 'Devices' ? Math.floor(Math.random() * 5) + 1 : `₹${Math.floor(Math.random() * 5000)}`}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Geo Intelligence */}
        <section>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Globe size={12} /> Geo Intelligence
          </h3>
          <div className="space-y-2 text-xs">
             <div className="flex justify-between items-center p-2 bg-[#0f0f0f] rounded border border-[#1a1a1a]">
               <div className="flex items-center gap-2 text-gray-400">
                 <MapPin size={12} /> Billing Address
               </div>
               <span className="text-gray-200">Mumbai, MH (IN)</span>
             </div>
             <div className="flex justify-between items-center p-2 bg-[#0f0f0f] rounded border border-[#1a1a1a]">
               <div className="flex items-center gap-2 text-gray-400">
                 <MapPin size={12} /> Device IP
               </div>
               <span className="text-orange-400">Lagos, NG (Proxy Detected)</span>
             </div>
             <div className="flex justify-between items-center p-2 bg-[#0f0f0f] rounded border border-[#1a1a1a]">
               <div className="flex items-center gap-2 text-gray-400">
                 <CreditCard size={12} /> BIN Country
               </div>
               <span className="text-gray-200">India (IN)</span>
             </div>
          </div>
        </section>

      </div>

      {/* Action Footer */}
      <div className="p-4 border-t border-[#1a1a1a] bg-[#0A0A0A] flex gap-2">
        <button className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-semibold rounded transition-colors border border-white/10">
          Dismiss
        </button>
        <button className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded shadow-lg shadow-red-900/20 transition-colors">
          Block User
        </button>
      </div>
    </div>
  );
}
