import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, X, Loader2, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  action?: 'updated' | 'ran' | 'error';
}

interface AIAssistantProps {
  onUpdateVariable: (name: string, value: string) => void;
  onRunModel: () => void;
  variables: Array<{ name: string; value: string }>;
  isOpen: boolean;
  onClose: () => void;
}

export function AIAssistant({ onUpdateVariable, onRunModel, variables, isOpen, onClose }: AIAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: "I'm your Financial AI. I can **directly modify** your model and run it.\n\nTry:\n• \"Set monthly investment to 50000\"\n• \"Change rate to 15%\"\n• \"Set years to 30 and run\"\n• \"Double the investment\"\n• \"What if inflation is 8%?\"" }
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const findVariable = (searchTerms: string[]): { name: string; value: string } | null => {
    const varMappings: Record<string, string[]> = {
      'monthly_invest': ['monthly', 'invest', 'investment', 'sip', 'contribution'],
      'rate': ['rate', 'return', 'cagr', 'interest'],
      'years': ['years', 'year', 'horizon', 'tenure', 'duration', 'period'],
      'step_up': ['step', 'stepup', 'increase', 'growth'],
      'inflation': ['inflation', 'inflate'],
      'principal': ['principal', 'loan', 'amount'],
      'income': ['income', 'salary', 'earning'],
      'current_age': ['current', 'age', 'now'],
      'retire_age': ['retire', 'retirement'],
      'monthly_expense': ['expense', 'spending', 'cost'],
      'deductions_80c': ['deduction', '80c', 'tax'],
    };

    for (const v of variables) {
      // Direct match
      if (searchTerms.some(term => v.name.toLowerCase().includes(term))) {
        return v;
      }
      // Mapping match
      const aliases = varMappings[v.name];
      if (aliases && searchTerms.some(term => aliases.includes(term))) {
        return v;
      }
    }
    return null;
  };

  const processCommand = (text: string): { response: string; action?: 'updated' | 'ran' | 'error' } => {
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/);
    let shouldRun = lowerText.includes('run') || lowerText.includes('calculate') || lowerText.includes('what if') || lowerText.includes('show me');

    // Extract number from text
    const numberMatch = text.match(/[\d,]+\.?\d*/);
    const extractedNumber = numberMatch ? numberMatch[0].replace(/,/g, '') : null;

    // Extract percentage
    const percentMatch = text.match(/([\d.]+)\s*%/);
    const percentValue = percentMatch ? (parseFloat(percentMatch[1]) / 100).toString() : null;

    // Determine the value to use
    let newValue = percentValue || extractedNumber;

    // Handle "double", "triple", "half"
    if (lowerText.includes('double')) {
      const variable = findVariable(words);
      if (variable) {
        const currentVal = parseFloat(variable.value);
        if (!isNaN(currentVal)) {
          newValue = (currentVal * 2).toString();
        }
      }
    } else if (lowerText.includes('triple')) {
      const variable = findVariable(words);
      if (variable) {
        const currentVal = parseFloat(variable.value);
        if (!isNaN(currentVal)) {
          newValue = (currentVal * 3).toString();
        }
      }
    } else if (lowerText.includes('half')) {
      const variable = findVariable(words);
      if (variable) {
        const currentVal = parseFloat(variable.value);
        if (!isNaN(currentVal)) {
          newValue = (currentVal / 2).toString();
        }
      }
    }

    // Find the variable to update
    const variable = findVariable(words);

    if (variable && newValue) {
      // Actually update the variable!
      onUpdateVariable(variable.name, newValue);
      
      if (shouldRun) {
        setTimeout(() => onRunModel(), 100);
        return {
          response: `✓ **Updated ${variable.name}** to ${newValue}\n✓ **Running model...**`,
          action: 'ran'
        };
      }
      
      return {
        response: `✓ **Updated ${variable.name}** to ${newValue}\n\nClick Run Model to see results, or say "run" to execute.`,
        action: 'updated'
      };
    }

    // Just run command
    if (lowerText === 'run' || lowerText === 'calculate' || lowerText === 'execute') {
      onRunModel();
      return { response: '✓ **Running model...**', action: 'ran' };
    }

    // Show current variables
    if (lowerText.includes('show') && (lowerText.includes('variable') || lowerText.includes('current'))) {
      const varList = variables.map(v => `• **${v.name}** = ${v.value}`).join('\n');
      return { response: `Current variables:\n${varList}` };
    }

    // Help
    if (lowerText.includes('help')) {
      return {
        response: "I can modify your model directly!\n\n**Examples:**\n• \"Set rate to 15%\"\n• \"Change years to 25\"\n• \"Double the investment\"\n• \"What if inflation is 8%?\"\n• \"Run\" to execute"
      };
    }

    return {
      response: `I couldn't understand that. Try:\n• "Set [variable] to [value]"\n• "What if [variable] is [value]?"\n\nAvailable variables:\n${variables.map(v => `• ${v.name}`).join('\n')}`,
      action: 'error'
    };
  };

  const handleSend = () => {
    if (!input.trim()) return;
    
    const userText = input;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsProcessing(true);

    setTimeout(() => {
      const { response, action } = processCommand(userText);
      setMessages(prev => [...prev, { role: 'assistant', text: response, action }]);
      setIsProcessing(false);
    }, 200);
  };

  if (!isOpen) return null;

  return (
    <motion.div 
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: 320, opacity: 1 }}
      exit={{ width: 0, opacity: 0 }}
      className="h-full border-l border-white/10 bg-[#0a0a0a] flex flex-col"
    >
      <div className="h-10 bg-black/40 border-b border-white/5 flex items-center justify-between px-3">
        <div className="flex items-center gap-2 text-sm font-bold text-cyan-400">
          <Sparkles size={16} />
          AI Assistant
        </div>
        <button onClick={onClose} className="text-neutral-500 hover:text-white"><X size={14} /></button>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] p-2.5 text-xs whitespace-pre-wrap ${
              m.role === 'user' 
                ? 'bg-cyan-600/20 text-cyan-100 border border-cyan-500/30' 
                : m.action === 'error'
                  ? 'bg-red-900/30 text-red-200 border border-red-500/30'
                  : m.action === 'updated' || m.action === 'ran'
                    ? 'bg-emerald-900/30 text-emerald-200 border border-emerald-500/30'
                    : 'bg-neutral-800/80 text-neutral-300'
            }`}>
              {m.text.split('**').map((part, idx) => 
                idx % 2 === 1 ? <strong key={idx} className="text-white">{part}</strong> : part
              )}
            </div>
          </div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
            <div className="p-2.5 bg-neutral-800/80 text-neutral-400 text-xs flex items-center gap-2">
              <Loader2 size={12} className="animate-spin" /> Processing...
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="px-3 py-2 border-t border-white/5 flex gap-2 flex-wrap">
        <button 
          onClick={() => { setInput('Run'); handleSend(); }}
          className="px-2 py-1 bg-cyan-600/20 text-cyan-400 text-[10px] hover:bg-cyan-600/30 flex items-center gap-1"
        >
          <Play size={10} /> Run Model
        </button>
        <button 
          onClick={() => setInput('Show current variables')}
          className="px-2 py-1 bg-white/5 text-neutral-400 text-[10px] hover:bg-white/10"
        >
          Show Variables
        </button>
      </div>

      <div className="p-3 border-t border-white/5">
        <div className="relative">
          <input 
            type="text" 
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            placeholder="e.g., Set rate to 15%..."
            className="w-full bg-neutral-900 border border-white/10 px-3 py-2.5 pr-10 text-xs focus:outline-none focus:border-cyan-500/50"
          />
          <button 
            onClick={handleSend}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 bg-cyan-600 text-white hover:bg-cyan-500"
          >
            <Send size={12} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
