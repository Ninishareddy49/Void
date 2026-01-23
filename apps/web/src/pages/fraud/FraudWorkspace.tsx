import { useState, useEffect } from 'react';
import { NavRail } from './NavRail';
import { AlertQueue } from './AlertQueue';
import { InvestigationBlade } from './InvestigationBlade';
import { useFraudStore } from './fraudStore';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';

export function FraudWorkspace() {
  const [activeView, setActiveView] = useState<'queue' | 'cases' | 'rules'>('queue');
  const { selectedAlert, fetchAlerts, seedData, isLoading } = useFraudStore();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchAlerts({ id: user.id, role: user.role });
    }
  }, [fetchAlerts, user]);

  const handleSeed = () => {
    if (user && user.email) {
      // Pass full user object (id, role, email) to seedData
      seedData(user as any); 
    }
  };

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
              {/* Temp Seed Control */}
              <div className="h-10 bg-[#0a0a0a] border-b border-[#1a1a1a] flex items-center justify-between px-4">
                  <span className="text-xs text-gray-500">Live Feed</span>
                  <button 
                    onClick={handleSeed} 
                    disabled={isLoading || !user?.email}
                    className="text-[10px] bg-blue-600/20 text-blue-400 px-2 py-1 rounded border border-blue-600/30 hover:bg-blue-600/30 disabled:opacity-50"
                  >
                    {isLoading ? 'Loading...' : 'GENERATE TEST DATA'}
                  </button>
              </div>
              <AlertQueue />
            </div>

            {/* 3. The Investigation Blade (Context Panel) */}
            <AnimatePresence mode="wait">
              {selectedAlert && (
                <div className="w-[450px] min-w-[450px] shrink-0 bg-[#0A0A0A] border-l border-[#1a1a1a] flex flex-col shadow-2xl z-20">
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
