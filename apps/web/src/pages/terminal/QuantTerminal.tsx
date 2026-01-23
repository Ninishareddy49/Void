import { useState, useCallback } from 'react';
import { ScriptEditor } from './ScriptEditor';
import { OutputGrid, type SimulationResult } from './OutputGrid';
import { ControlDeck } from './ControlDeck';
import { ActivityBar } from './ActivityBar';
import { VariableInspector } from './VariableInspector';
import { AIAssistant } from './AIAssistant';
import { StatusBar } from './StatusBar';
import { AnalysisModal } from './AnalysisModal';
import { ResizablePanel } from './ResizablePanel';
import { Code2, Variable, Sparkles } from 'lucide-react';

type ModuleType = 'SIP' | 'LOAN' | 'TAX' | 'RETIREMENT';
type LeftPanelView = 'variables' | 'code';

const TEMPLATES: Record<ModuleType, string> = {
  SIP: `// SIP Wealth Builder
const monthly_invest = 25000;
const rate = 0.12;
const years = 20;
const step_up = 0.10;
const inflation = 0.06;

const result = SIMULATE.sip({
  amount: monthly_invest,
  rate: rate,
  years: years,
  step_up: step_up,
  inflation: inflation
});

return result;`,

  LOAN: `// Loan EMI Calculator
const principal = 5000000;
const rate = 0.085;
const tenure_years = 20;

const result = SIMULATE.emi({
  principal: principal,
  rate: rate,
  years: tenure_years
});

return result;`,

  TAX: `// Tax Calculation (New Regime)
const income = 1500000;
const deductions_80c = 150000;

const result = SIMULATE.tax({
  income: income,
  deductions: deductions_80c,
  regime: 'new'
});

return result;`,

  RETIREMENT: `// Retirement Corpus Planning
const current_age = 30;
const retire_age = 60;
const monthly_expense = 50000;
const inflation = 0.06;

const result = SIMULATE.retirement({
  current_age: current_age,
  retire_age: retire_age,
  monthly_expense: monthly_expense,
  inflation: inflation
});

return result;`
};

// Financial simulation engine
const createSimulator = () => ({
  sip: (params: { amount: number; rate: number; years: number; step_up?: number; inflation?: number }) => {
    const { amount, rate, years, step_up = 0, inflation = 0 } = params;
    const results: SimulationResult[] = [];
    let balance = 0;
    let currentMonthly = amount;
    let totalInvested = 0;

    for (let year = 1; year <= years; year++) {
      const openingBalance = balance;
      let yearlyInvestment = 0;

      for (let month = 1; month <= 12; month++) {
        balance = (balance + currentMonthly) * (1 + rate / 12);
        yearlyInvestment += currentMonthly;
        totalInvested += currentMonthly;
      }

      const interestEarned = balance - openingBalance - yearlyInvestment;
      const realValue = balance / Math.pow(1 + inflation, year);

      results.push({
        year,
        openingBalance: Math.round(openingBalance),
        investment: Math.round(yearlyInvestment),
        interestEarned: Math.round(interestEarned),
        closingBalance: Math.round(balance),
        realValue: Math.round(realValue),
        totalInvested: Math.round(totalInvested),
      });

      currentMonthly = currentMonthly * (1 + step_up);
    }

    return results;
  },

  emi: (params: { principal: number; rate: number; years: number }) => {
    const { principal, rate, years } = params;
    const monthlyRate = rate / 12;
    const months = years * 12;
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
    
    const results: SimulationResult[] = [];
    let balance = principal;
    let totalPaid = 0;

    for (let year = 1; year <= years; year++) {
      const openingBalance = balance;
      let yearlyPrincipal = 0;
      let yearlyInterest = 0;

      for (let month = 1; month <= 12; month++) {
        const interest = balance * monthlyRate;
        const principalPart = emi - interest;
        balance -= principalPart;
        yearlyInterest += interest;
        yearlyPrincipal += principalPart;
        totalPaid += emi;
      }

      results.push({
        year,
        openingBalance: Math.round(openingBalance),
        investment: Math.round(yearlyPrincipal),
        interestEarned: Math.round(yearlyInterest),
        closingBalance: Math.round(Math.max(0, balance)),
        realValue: Math.round(emi * 12),
        totalInvested: Math.round(totalPaid),
      });
    }

    return results;
  },

  tax: (params: { income: number; deductions?: number; regime?: string }) => {
    const { income, deductions = 0, regime = 'new' } = params;
    const taxableIncome = regime === 'old' ? Math.max(0, income - deductions) : income;
    
    let tax = 0;
    if (regime === 'new') {
      if (taxableIncome > 1500000) tax += (taxableIncome - 1500000) * 0.30;
      if (taxableIncome > 1200000) tax += Math.min(taxableIncome - 1200000, 300000) * 0.20;
      if (taxableIncome > 900000) tax += Math.min(taxableIncome - 900000, 300000) * 0.15;
      if (taxableIncome > 600000) tax += Math.min(taxableIncome - 600000, 300000) * 0.10;
      if (taxableIncome > 300000) tax += Math.min(taxableIncome - 300000, 300000) * 0.05;
    } else {
      if (taxableIncome > 1000000) tax += (taxableIncome - 1000000) * 0.30;
      if (taxableIncome > 500000) tax += Math.min(taxableIncome - 500000, 500000) * 0.20;
      if (taxableIncome > 250000) tax += Math.min(taxableIncome - 250000, 250000) * 0.05;
    }
    
    const cess = tax * 0.04;

    return [{
      year: 1,
      openingBalance: income,
      investment: deductions,
      interestEarned: Math.round(tax + cess),
      closingBalance: Math.round(income - tax - cess),
      realValue: Math.round((tax + cess) / income * 100),
      totalInvested: taxableIncome,
    }];
  },

  retirement: (params: { current_age: number; retire_age: number; monthly_expense: number; inflation: number }) => {
    const { current_age, retire_age, monthly_expense, inflation } = params;
    const yearsToRetire = retire_age - current_age;
    const retirementYears = 85 - retire_age;
    
    const results: SimulationResult[] = [];
    
    for (let year = 1; year <= yearsToRetire + retirementYears; year++) {
      const age = current_age + year;
      const inflatedExpense = monthly_expense * Math.pow(1 + inflation, year) * 12;
      
      results.push({
        year,
        openingBalance: age,
        investment: Math.round(inflatedExpense),
        interestEarned: 0,
        closingBalance: year <= yearsToRetire ? 0 : Math.round(inflatedExpense),
        realValue: Math.round(inflatedExpense / Math.pow(1 + inflation, year)),
        totalInvested: 0,
      });
    }
    
    return results;
  }
});

const SIMULATE = createSimulator();

interface SavedScenario {
  name: string;
  script: string;
  module: ModuleType;
}

export function QuantTerminal() {
  const [activeModule, setActiveModule] = useState<ModuleType>('SIP');
  const [script, setScript] = useState(TEMPLATES.SIP);
  const [results, setResults] = useState<SimulationResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logs, setLogs] = useState<string[]>(['[System] Quantitative Terminal v2.3 initialized.']);
  const [leftPanelView, setLeftPanelView] = useState<LeftPanelView>('variables');
  const [showAI, setShowAI] = useState(false);
  const [analysisModal, setAnalysisModal] = useState<'sensitivity' | 'montecarlo' | null>(null);
  const [savedScenarios, setSavedScenarios] = useState<SavedScenario[]>(() => {
    const saved = localStorage.getItem('visnova_scenarios');
    return saved ? JSON.parse(saved) : [];
  });
  const [showSavedMenu, setShowSavedMenu] = useState(false);

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };

  const handleModuleChange = (module: ModuleType) => {
    setActiveModule(module);
    setScript(TEMPLATES[module]);
    setResults([]);
    addLog(`Switched to ${module} module`);
  };

  const runModel = useCallback(() => {
    setIsRunning(true);
    setError(null);
    addLog('Executing model...');

    try {
      const fn = new Function('SIMULATE', script);
      const output = fn(SIMULATE);
      
      if (Array.isArray(output)) {
        setResults(output);
        addLog(`Success: Generated ${output.length} rows`);
      } else {
        setError('Script must return an array of results');
        addLog('Error: Script must return an array');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Script execution failed';
      setError(msg);
      addLog(`Error: ${msg}`);
    } finally {
      setIsRunning(false);
    }
  }, [script]);

  const runSimulationWithParams = useCallback((overrides: Record<string, number>): SimulationResult[] => {
    try {
      let modifiedScript = script;
      for (const [key, value] of Object.entries(overrides)) {
        modifiedScript = modifiedScript.replace(
          new RegExp(`(const\\s+${key}\\s*=\\s*)[^;]+`),
          `$1${value}`
        );
      }
      const fn = new Function('SIMULATE', modifiedScript);
      return fn(SIMULATE) || [];
    } catch {
      return [];
    }
  }, [script]);

  const exportToCSV = () => {
    if (results.length === 0) {
      addLog('Error: No data to export');
      return;
    }
    
    const headers = ['Year', 'Opening Balance', 'Investment', 'Interest Earned', 'Closing Balance', 'Real Value', 'Total Invested'];
    const rows = results.map(r => [
      r.year, r.openingBalance, r.investment, r.interestEarned, r.closingBalance, r.realValue, r.totalInvested
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `visnova_${activeModule.toLowerCase()}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addLog('Exported to CSV');
  };

  const saveScenario = () => {
    const name = prompt('Enter scenario name:');
    if (!name) return;
    
    const newScenario: SavedScenario = { name, script, module: activeModule };
    const updated = [...savedScenarios, newScenario];
    setSavedScenarios(updated);
    localStorage.setItem('visnova_scenarios', JSON.stringify(updated));
    addLog(`Saved scenario: ${name}`);
  };

  const loadScenario = (scenario: SavedScenario) => {
    setActiveModule(scenario.module);
    setScript(scenario.script);
    setShowSavedMenu(false);
    addLog(`Loaded scenario: ${scenario.name}`);
  };

  // Update a variable in the script
  const updateVariable = useCallback((name: string, newValue: string) => {
    const regex = new RegExp(`(const\\s+${name}\\s*=\\s*)[^;]+`);
    if (regex.test(script)) {
      const newScript = script.replace(regex, `$1${newValue}`);
      setScript(newScript);
      addLog(`Updated ${name} to ${newValue}`);
    }
  }, [script]);

  // Extract variables from script for inspector
  const extractedVars = script.match(/const\s+(\w+)\s*=\s*([^;]+)/g)?.map(m => {
    const match = m.match(/const\s+(\w+)\s*=\s*(.+)/);
    return match ? { name: match[1], value: match[2].trim() } : null;
  }).filter(Boolean) || [];

  return (
    <div className="h-full w-full bg-[#030303] text-white flex font-mono">
      {/* Activity Bar */}
      <ResizablePanel defaultWidth={56} minWidth={48} maxWidth={200} position="left" className="bg-[#0a0a0a] border-r border-white/5">
        <ActivityBar 
          activeModule={activeModule} 
          onModuleChange={handleModuleChange}
          onToggleInspector={() => setLeftPanelView(prev => prev === 'variables' ? 'code' : 'variables')}
          onToggleConsole={() => setShowAI(!showAI)}
        />
      </ResizablePanel>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Control Deck */}
        <ControlDeck 
          onRun={runModel} 
          isRunning={isRunning} 
          error={error}
          activeModule={activeModule}
          onExportCSV={exportToCSV}
          onSensitivity={() => setAnalysisModal('sensitivity')}
          onMonteCarlo={() => setAnalysisModal('montecarlo')}
          onSave={saveScenario}
          onLoad={() => setShowSavedMenu(!showSavedMenu)}
          savedCount={savedScenarios.length}
        />

        {/* Saved Scenarios Dropdown */}
        {showSavedMenu && savedScenarios.length > 0 && (
          <div className="absolute top-14 right-4 z-30 bg-[#0a0a0a] border border-white/10 shadow-xl">
            {savedScenarios.map((s, i) => (
              <button
                key={i}
                onClick={() => loadScenario(s)}
                className="block w-full text-left px-4 py-2 text-xs hover:bg-white/5"
              >
                <span className="text-cyan-400">{s.name}</span>
                <span className="text-neutral-500 ml-2">({s.module})</span>
              </button>
            ))}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Variables/Code Switcher */}
          <ResizablePanel defaultWidth={280} minWidth={200} maxWidth={500} position="left" className="border-r border-white/5 bg-[#0a0a0a] flex flex-col">
            {/* Tab Switcher */}
            <div className="h-9 bg-black/40 border-b border-white/5 flex items-center px-2 gap-1">
              <button
                onClick={() => setLeftPanelView('variables')}
                className={`flex items-center gap-1.5 px-3 py-1 text-[11px] transition-colors ${
                  leftPanelView === 'variables' ? 'bg-white/10 text-cyan-400' : 'text-neutral-500 hover:text-white'
                }`}
              >
                <Variable size={12} /> Variables
              </button>
              <button
                onClick={() => setLeftPanelView('code')}
                className={`flex items-center gap-1.5 px-3 py-1 text-[11px] transition-colors ${
                  leftPanelView === 'code' ? 'bg-white/10 text-cyan-400' : 'text-neutral-500 hover:text-white'
                }`}
              >
                <Code2 size={12} /> Code Editor
              </button>
              <div className="flex-1" />
              <button
                onClick={() => setShowAI(!showAI)}
                className={`flex items-center gap-1 px-2 py-1 text-[11px] transition-colors ${
                  showAI ? 'text-cyan-400' : 'text-neutral-500 hover:text-cyan-400'
                }`}
              >
                <Sparkles size={12} /> AI
              </button>
            </div>
            
            <div className="flex-1 overflow-hidden">
              {leftPanelView === 'variables' ? (
                <VariableInspector 
                  variables={extractedVars as Array<{name: string; value: string}>} 
                  onUpdateVariable={updateVariable}
                />
              ) : (
                <ScriptEditor value={script} onChange={setScript} onRun={runModel} />
              )}
            </div>
          </ResizablePanel>

          {/* Output Grid */}
          <div className="flex-1 overflow-hidden">
            <OutputGrid results={results} />
          </div>

          {/* AI Assistant Panel */}
          <AIAssistant 
            isOpen={showAI}
            onClose={() => setShowAI(false)}
            variables={extractedVars as Array<{name: string; value: string}>}
            onUpdateVariable={updateVariable}
            onRunModel={runModel}
          />
        </div>

        {/* Compact Status Bar */}
        <StatusBar 
          logs={logs} 
          onClear={() => setLogs([])} 
          resultsCount={results.length}
          activeModule={activeModule}
        />
      </div>

      {/* Analysis Modal */}
      {analysisModal && (
        <AnalysisModal
          isOpen={true}
          onClose={() => setAnalysisModal(null)}
          type={analysisModal}
          baseResults={results}
          runSimulation={runSimulationWithParams}
        />
      )}
    </div>
  );
}
