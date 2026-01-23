export interface SimulationResult {
  year: number;
  openingBalance: number;
  investment: number;
  interestEarned: number;
  closingBalance: number;
  realValue: number;
  totalInvested: number;
}

interface OutputGridProps {
  results: SimulationResult[];
}

const formatINR = (value: number) => {
  if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
  if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
  return `₹${value.toLocaleString('en-IN')}`;
};

export function OutputGrid({ results }: OutputGridProps) {
  if (results.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-[#080808] text-neutral-500">
        <div className="text-6xl mb-4 opacity-20">▶</div>
        <p className="text-sm">Run your model to see projections</p>
        <p className="text-xs mt-2 text-neutral-600">Press Ctrl+Enter or click "Run Model"</p>
      </div>
    );
  }

  const finalRow = results[results.length - 1];

  return (
    <div className="h-full flex flex-col bg-[#080808]">
      {/* Summary Header */}
      <div className="h-20 bg-black/40 border-b border-white/5 flex items-center justify-around px-6">
        <SummaryBox label="Final Corpus" value={formatINR(finalRow.closingBalance)} color="text-emerald-400" />
        <SummaryBox label="Total Invested" value={formatINR(finalRow.totalInvested)} color="text-cyan-400" />
        <SummaryBox label="Wealth Created" value={formatINR(finalRow.closingBalance - finalRow.totalInvested)} color="text-purple-400" />
        <SummaryBox label="Real Value (Today)" value={formatINR(finalRow.realValue)} color="text-yellow-400" />
      </div>

      {/* Data Grid */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-[#0a0a0a] z-10">
            <tr className="text-left text-neutral-400 uppercase tracking-wider">
              <th className="px-4 py-3 font-semibold border-b border-white/5">Year</th>
              <th className="px-4 py-3 font-semibold border-b border-white/5 text-right">Opening</th>
              <th className="px-4 py-3 font-semibold border-b border-white/5 text-right">Investment</th>
              <th className="px-4 py-3 font-semibold border-b border-white/5 text-right">Interest</th>
              <th className="px-4 py-3 font-semibold border-b border-white/5 text-right">Closing</th>
              <th className="px-4 py-3 font-semibold border-b border-white/5 text-right">Real Value</th>
            </tr>
          </thead>
          <tbody>
            {results.map((row, idx) => (
              <tr 
                key={row.year} 
                className={`border-b border-white/5 hover:bg-white/5 transition-colors ${idx % 2 === 0 ? 'bg-white/[0.02]' : ''}`}
              >
                <td className="px-4 py-3 font-bold text-cyan-400">{row.year}</td>
                <td className="px-4 py-3 text-right text-neutral-400">{formatINR(row.openingBalance)}</td>
                <td className="px-4 py-3 text-right text-cyan-300">{formatINR(row.investment)}</td>
                <td className="px-4 py-3 text-right text-emerald-400">{formatINR(row.interestEarned)}</td>
                <td className="px-4 py-3 text-right font-semibold text-white">{formatINR(row.closingBalance)}</td>
                <td className="px-4 py-3 text-right text-yellow-400">{formatINR(row.realValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SummaryBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-center">
      <p className="text-[10px] text-neutral-500 uppercase tracking-wider mb-1">{label}</p>
      <p className={`text-xl font-bold ${color}`}>{value}</p>
    </div>
  );
}
