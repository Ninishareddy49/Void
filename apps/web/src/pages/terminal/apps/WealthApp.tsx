import { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid 
} from 'recharts';
import { useTerminalStore } from '../useTerminalStore';
import { motion } from 'framer-motion';
import { TrendingUp, DollarSign, RefreshCw, BarChart2 } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useTheme } from '../../../context/ThemeContext';

export function WealthApp() {
  const { colors } = useTheme();
  const { globalInflation } = useTerminalStore();
  
  // Local State for Wealth Calculator
  const [monthlyInvestment, setMonthlyInvestment] = useState(10000);
  const [years, setYears] = useState(15);
  const [expectedReturn, setExpectedReturn] = useState(12);
  const [stepUp, setStepUp] = useState(10); // % increase per year

  // Calculation Logic
  const data = useMemo(() => {
     let currentCorpus = 0;
     let totalInvested = 0;
     let currentMonthly = monthlyInvestment;
     const chartData = [];

     for (let year = 1; year <= years; year++) {
        // Calculate for 12 months
        for (let m = 1; m <= 12; m++) {
            currentCorpus = (currentCorpus + currentMonthly) * (1 + (expectedReturn / 100) / 12);
            totalInvested += currentMonthly;
        }
        
        // Apply Step Up for next year
        currentMonthly = currentMonthly * (1 + (stepUp / 100));

        // Inflation Adjusted Value
        const realValue = currentCorpus / Math.pow(1 + (globalInflation / 100), year);

        chartData.push({
            year,
            invested: Math.round(totalInvested),
            value: Math.round(currentCorpus),
            realValue: Math.round(realValue)
        });
     }
     return chartData;
  }, [monthlyInvestment, years, expectedReturn, stepUp, globalInflation]);

  const finalValue = data[data.length - 1]?.value || 0;
  const finalRealValue = data[data.length - 1]?.realValue || 0;

  return (
    <div className="h-full flex flex-col gap-6 p-6 overflow-y-auto custom-scrollbar">
       {/* Header */}
       <div className="flex justify-between items-center border-b border-white/10 pb-4">
          <div>
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-500 flex items-center gap-2">
                <TrendingUp size={24} className="text-emerald-400" /> Wealth Lab
            </h2>
            <p className="text-neutral-400 text-sm">Advanced SIP & Inflation Modeling</p>
          </div>
          <div className="flex gap-4">
             <StatBox label="Projected Corpus" value={`₹${(finalValue / 10000000).toFixed(2)} Cr`} color="#10b981" />
             <StatBox label="Real Value (Today)" value={`₹${(finalRealValue / 10000000).toFixed(2)} Cr`} color="#0ea5e9" />
          </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {/* Controls Panel */}
          <div className="lg:col-span-1 flex flex-col gap-6 bg-white/5 p-4 rounded-xl border border-white/10">
              <ControlSlider label="Monthly Investment (SIP)" value={monthlyInvestment} min={500} max={200000} step={500} onChange={setMonthlyInvestment} prefix="₹" />
              <ControlSlider label="Time Period (Years)" value={years} min={1} max={40} step={1} onChange={setYears} suffix=" Yrs" />
              <ControlSlider label="Expected Return (CAGR)" value={expectedReturn} min={4} max={30} step={0.5} onChange={setExpectedReturn} suffix="%" color="text-yellow-400" />
              <ControlSlider label="Annual Step-Up" value={stepUp} min={0} max={50} step={1} onChange={setStepUp} suffix="%" color="text-purple-400" />
              
              <div className="mt-auto p-4 bg-black/40 rounded-lg border border-white/5">
                 <p className="text-xs text-neutral-500 uppercase font-semibold mb-2">Global Assumptions</p>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-neutral-300">Inflation Rate</span>
                    <span className="text-rose-400 font-mono font-bold">{globalInflation}%</span>
                 </div>
              </div>
          </div>

          {/* Visualization Panel */}
          <div className="lg:col-span-2 bg-black/20 rounded-xl border border-white/10 p-4 flex flex-col min-h-[400px]">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                   <defs>
                      <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorReal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                      </linearGradient>
                   </defs>
                   <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                   <XAxis dataKey="year" stroke="#525252" />
                   <YAxis hide />
                   <Tooltip 
                      contentStyle={{ backgroundColor: '#171717', border: '1px solid #333' }}
                      itemStyle={{ color: '#fff' }}
                      formatter={(val: number) => `₹${(val / 100000).toFixed(1)}L`}
                   />
                   <Area type="monotone" dataKey="value" stroke="#10b981" strokeWidth={2} fill="url(#colorVal)" name="Projected Value" />
                   <Area type="monotone" dataKey="realValue" stroke="#0ea5e9" strokeWidth={2} strokeDasharray="5 5" fill="none" name="Inflation Adjusted" />
                   <Area type="monotone" dataKey="invested" stroke="#525252" strokeWidth={1} fill="none" name="Total Invested" />
                </AreaChart>
             </ResponsiveContainer>
          </div>
       </div>
    </div>
  )
}

interface ControlSliderProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (val: number) => void;
    prefix?: string;
    suffix?: string;
    color?: string;
}

function ControlSlider({ label, value, min, max, step, onChange, prefix='', suffix='', color='text-cyan-400' }: ControlSliderProps) {
    return (
        <div className="space-y-2">
            <div className="flex justify-between text-sm">
                <span className="text-neutral-400 font-medium">{label}</span>
                <span className={cn("font-bold font-mono", color)}>{prefix}{value.toLocaleString()}{suffix}</span>
            </div>
            <input 
               type="range" min={min} max={max} step={step} value={value} 
               onChange={(e) => onChange(Number(e.target.value))}
               className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
        </div>
    )
}

interface StatBoxProps {
    label: string;
    value: string;
    color: string;
}

function StatBox({ label, value, color }: StatBoxProps) {
    return (
        <div className="text-right">
            <p className="text-xs text-neutral-500 uppercase font-bold">{label}</p>
            <p className="text-xl font-bold tracking-tight" style={{ color }}>{value}</p>
        </div>
    )
}
