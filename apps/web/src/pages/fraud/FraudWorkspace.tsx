import { useState, useEffect } from 'react';
import { NavRail } from './NavRail';
import { AlertQueue } from './AlertQueue';
import { InvestigationBlade } from './InvestigationBlade';
import { useFraudStore } from './fraudStore';
import { AnimatePresence } from 'framer-motion';

export function FraudWorkspace() {
  const [activeView, setActiveView] = useState<'queue' | 'cases' | 'rules'>('queue');
  const selectedAlert = useFraudStore(state => state.selectedAlert);

  return (
    <div className="flex h-screen w-full bg-[#050505] text-gray-300 font-mono overflow-hidden">
      {/* 1. Navigation Rail (Collapsed Context Switcher) */}
      <NavRail activeView={activeView} onViewChange={setActiveView} />

      {/* 2. Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {activeView === 'queue' ? (
          <div className="flex-1 flex">
            {/* The Queue: High Density Grid */}
            <div className="flex-1 flex flex-col min-w-0 border-r border-[#1a1a1a]">
              <AlertQueue />
            </div>

            {/* 3. The Investigation Blade (Context Panel) */}
            <AnimatePresence mode="wait">
              {selectedAlert && (
                <div className="w-[500px] bg-[#0A0A0A] border-l border-[#1a1a1a] flex flex-col shadow-2xl z-20">
                  <InvestigationBlade alertId={selectedAlert} />
                </div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            {/* Placeholder for other views */}
            <div>View: {activeView} (Coming Soon)</div>
          </div>
        )}
      </div>
    </div>
  );
}
