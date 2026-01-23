import { 
  AreaChart, Area, ResponsiveContainer 
} from 'recharts';
import { ArrowUp, TrendingUp } from 'lucide-react';

interface VelocityData {
  hourly: { count: number; amount: number; distinctMerchants: number };
  daily: { count: number; amount: number; distinctMerchants: number };
  weekly: { count: number; amount: number; distinctMerchants: number };
  trend: number[];
}

const TrendSparkline = ({ data }: { data: number[] }) => {
  const chartData = data.map((val, idx) => ({ i: idx, val }));
  return (
    <div className="h-10 w-full mt-2">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <Area 
            type="monotone" 
            dataKey="val" 
            stroke="#3b82f6" 
            strokeWidth={1.5}
            fillOpacity={1} 
            fill="url(#colorVal)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export function VelocityMatrix({ data }: { data: VelocityData }) {
  if (!data || !data.hourly) return <div className="p-4 text-xs text-gray-500 text-center bg-[#0a0a0a] border border-[#1a1a1a] rounded">No velocity data available</div>;

  return (
    <div className="border border-[#1a1a1a] rounded-lg overflow-hidden bg-[#0a0a0a] shadow-sm">
      <div className="grid grid-cols-3 bg-[#1a1a1a] gap-px">
        {/* Headers */}
        <div className="bg-[#050505] p-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center flex items-center justify-center">Metric</div>
        <div className="bg-[#050505] p-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">1 Hour</div>
        <div className="bg-[#050505] p-2 text-[10px] font-bold text-gray-500 uppercase tracking-wider text-center">24 Hours</div>
      </div>

      {/* Row 1: Transaction Count */}
      <div className="grid grid-cols-3 bg-[#1a1a1a] gap-px border-t border-[#1a1a1a]">
        <div className="bg-[#0a0a0a] p-3 text-xs font-semibold text-gray-400 flex flex-col justify-center">
          Transaction Count
          <span className="text-[9px] font-normal text-gray-600 mt-1">Total approved attempts</span>
        </div>
        <div className="bg-[#0a0a0a] p-3 text-center flex flex-col justify-center">
          <div className="text-base font-mono text-gray-200">{data.hourly.count}</div>
          <span className="text-[9px] text-red-500 flex items-center justify-center gap-0.5 font-bold">
            <ArrowUp size={8} /> 120%
          </span>
        </div>
        <div className="bg-[#0a0a0a] p-3 text-center flex flex-col justify-center">
          <div className="text-base font-mono text-gray-200">{data.daily.count}</div>
          <span className="text-[9px] text-orange-500 flex items-center justify-center gap-0.5 font-bold">
            <ArrowUp size={8} /> 45%
          </span>
        </div>
      </div>

      {/* Row 2: Total Amount */}
      <div className="grid grid-cols-3 bg-[#1a1a1a] gap-px border-t border-[#1a1a1a]">
        <div className="bg-[#0a0a0a] p-2 text-xs font-semibold text-gray-400 flex flex-col justify-center">
          Total Volume
          <span className="text-[9px] font-normal text-gray-600 mt-0.5">Value (INR)</span>
        </div>
        <div className="bg-[#0a0a0a] p-2 text-center flex flex-col justify-center">
          <div className="text-xs font-mono text-gray-300">₹{data.hourly.amount.toLocaleString()}</div>
        </div>
        <div className="bg-[#0a0a0a] p-2 text-center flex flex-col justify-center">
          <div className="text-xs font-mono text-gray-300">₹{data.daily.amount.toLocaleString()}</div>
        </div>
      </div>

      {/* Footer / Trend */}
      <div className="p-3 pr-4 bg-[#0a0a0a] border-t border-[#1a1a1a]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider flex items-center gap-2 shrink-0">
                <TrendingUp size={12} /> Velocity Trend (Last 20 Events)
            </span>
            <span className="text-[10px] text-blue-400 shrink-0 whitespace-nowrap">High Velocity Detected</span>
        </div>
        <TrendSparkline data={data.trend} />
      </div>
    </div>
  );
}
