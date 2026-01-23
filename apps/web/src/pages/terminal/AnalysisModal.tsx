import { useState } from 'react';
import { X, BarChart3, Zap, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import type { SimulationResult } from './OutputGrid';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'sensitivity' | 'montecarlo';
  baseResults: SimulationResult[];
  runSimulation: (params: Record<string, number>) => SimulationResult[];
}

export function AnalysisModal({ isOpen, onClose, type, baseResults, runSimulation }: AnalysisModalProps) {
  const [isRunning, setIsRunning] = useState(false);
  const [sensitivityResults, setSensitivityResults] = useState<{rate: number; years: number; corpus: number}[]>([]);
  const [monteCarloResults, setMonteCarloResults] = useState<{trial: number; corpus: number}[]>([]);

  const runSensitivity = () => {
    setIsRunning(true);
    const results: typeof sensitivityResults = [];
    
    const rates = [0.08, 0.10, 0.12, 0.14, 0.16];
    const yearsList = [10, 15, 20, 25, 30];
    
    for (const rate of rates) {
      for (const years of yearsList) {
        const simResults = runSimulation({ rate, years });
        const finalCorpus = simResults[simResults.length - 1]?.closingBalance || 0;
        results.push({ rate, years, corpus: finalCorpus });
      }
    }
    
    setSensitivityResults(results);
    setIsRunning(false);
  };

  const runMonteCarlo = () => {
    setIsRunning(true);
    const results: typeof monteCarloResults = [];
    const numTrials = 100;
    
    for (let trial = 1; trial <= numTrials; trial++) {
      // Random rate between 8% and 16%
      const rate = 0.08 + Math.random() * 0.08;
      // Random inflation between 4% and 8%
      const inflation = 0.04 + Math.random() * 0.04;
      
      const simResults = runSimulation({ rate, inflation });
      const finalCorpus = simResults[simResults.length - 1]?.closingBalance || 0;
      results.push({ trial, corpus: finalCorpus });
    }
    
    setMonteCarloResults(results.sort((a, b) => a.corpus - b.corpus));
    setIsRunning(false);
  };

  const formatCrore = (val: number) => `₹${(val / 10000000).toFixed(2)} Cr`;

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-[#0a0a0a] border border-white/10 w-[800px] max-h-[80vh] overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="h-12 bg-black/40 border-b border-white/5 flex items-center justify-between px-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            {type === 'sensitivity' ? <BarChart3 size={16} className="text-purple-400" /> : <Zap size={16} className="text-yellow-400" />}
            <span className={type === 'sensitivity' ? 'text-purple-400' : 'text-yellow-400'}>
              {type === 'sensitivity' ? 'Sensitivity Analysis' : 'Monte Carlo Simulation'}
            </span>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-white"><X size={16} /></button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {type === 'sensitivity' ? (
            <>
              <p className="text-xs text-neutral-400 mb-4">
                Analyze how changes in rate and investment horizon affect your final corpus.
              </p>
              
              <button
                onClick={runSensitivity}
                disabled={isRunning}
                className="mb-4 px-4 py-2 bg-purple-600 text-white text-xs hover:bg-purple-500 disabled:opacity-50"
              >
                {isRunning ? 'Running...' : 'Run Sensitivity Analysis'}
              </button>

              {sensitivityResults.length > 0 && (
                <div className="overflow-auto">
                  <table className="w-full text-xs">
                    <thead className="sticky top-0 bg-[#0a0a0a]">
                      <tr className="text-left text-neutral-400">
                        <th className="p-2 border-b border-white/5">Rate</th>
                        <th className="p-2 border-b border-white/5">Years</th>
                        <th className="p-2 border-b border-white/5 text-right">Final Corpus</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sensitivityResults.map((r, i) => (
                        <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                          <td className="p-2 text-purple-400">{(r.rate * 100).toFixed(0)}%</td>
                          <td className="p-2">{r.years}</td>
                          <td className="p-2 text-right font-semibold text-emerald-400">{formatCrore(r.corpus)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          ) : (
            <>
              <p className="text-xs text-neutral-400 mb-4">
                Run 100 simulations with random market returns (8-16%) and inflation (4-8%) to see the range of outcomes.
              </p>
              
              <button
                onClick={runMonteCarlo}
                disabled={isRunning}
                className="mb-4 px-4 py-2 bg-yellow-600 text-black text-xs font-semibold hover:bg-yellow-500 disabled:opacity-50"
              >
                {isRunning ? 'Simulating...' : 'Run 100 Trials'}
              </button>

              {monteCarloResults.length > 0 && (
                <div>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="bg-white/5 p-3">
                      <p className="text-[10px] text-neutral-500 uppercase">Worst Case (5th %ile)</p>
                      <p className="text-lg font-bold text-red-400">{formatCrore(monteCarloResults[4]?.corpus || 0)}</p>
                    </div>
                    <div className="bg-white/5 p-3">
                      <p className="text-[10px] text-neutral-500 uppercase">Expected (50th %ile)</p>
                      <p className="text-lg font-bold text-cyan-400">{formatCrore(monteCarloResults[49]?.corpus || 0)}</p>
                    </div>
                    <div className="bg-white/5 p-3">
                      <p className="text-[10px] text-neutral-500 uppercase">Best Case (95th %ile)</p>
                      <p className="text-lg font-bold text-emerald-400">{formatCrore(monteCarloResults[94]?.corpus || 0)}</p>
                    </div>
                  </div>
                  
                  <div className="max-h-48 overflow-y-auto">
                    <table className="w-full text-xs">
                      <thead className="sticky top-0 bg-[#0a0a0a]">
                        <tr className="text-left text-neutral-400">
                          <th className="p-2 border-b border-white/5">Percentile</th>
                          <th className="p-2 border-b border-white/5 text-right">Corpus</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[0, 9, 24, 49, 74, 89, 99].map(i => (
                          <tr key={i} className="border-b border-white/5">
                            <td className="p-2">{i + 1}th</td>
                            <td className="p-2 text-right font-semibold">{formatCrore(monteCarloResults[i]?.corpus || 0)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
