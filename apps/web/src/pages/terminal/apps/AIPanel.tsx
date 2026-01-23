import { useState, useRef, useEffect } from 'react';
import { useTerminalStore } from '../useTerminalStore';
import { Send, Bot, Sparkles, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function AIPanel() {
  const { isAIOpen, toggleAI, setGlobalInflation } = useTerminalStore();
  const [messages, setMessages] = useState<{role: 'user' | 'assistant', text: string}[]>([
      { role: 'assistant', text: "Hello! I'm your Financial Copilot. I can control the terminal for you. Try saying 'Set inflation to 8%'." }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = () => {
      if (!input.trim()) return;
      
      const userText = input;
      setMessages(prev => [...prev, { role: 'user', text: userText }]);
      setInput('');

      // Mock AI Logic (Regex Intent Detection)
      setTimeout(() => {
          let response = "I'm processing that financial model...";
          
          // Intent: Set Inflation
          const inflationMatch = userText.match(/inflation.*?(\d+)/i);
          if (inflationMatch) {
             const val = parseInt(inflationMatch[1]);
             setGlobalInflation(val);
             response = `Done. I've updated the Global Inflation Assumption to ${val}%. Check the charts.`;
          }
          // Intent: SIP
          else if (userText.match(/sip/i)) {
              response = "I see you're interested in SIPs. The Wealth Lab is open. Use the sliders to adjust your monthly investment.";
          }
          
          setMessages(prev => [...prev, { role: 'assistant', text: response }]);
      }, 600);
  };

  return (
    <AnimatePresence>
      {isAIOpen && (
        <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="h-full border-l border-white/10 bg-zinc-950 flex flex-col"
        >
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-2 font-bold text-cyan-400">
                    <Sparkles size={18} />
                    <span>Gemini Fin-AI</span>
                </div>
                <button onClick={toggleAI} className="hover:text-white text-neutral-500"><X size={16} /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar" ref={scrollRef}>
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] p-3 rounded-xl text-sm ${
                            m.role === 'user' 
                            ? 'bg-cyan-600/20 text-cyan-100 border border-cyan-500/30 rounded-tr-none' 
                            : 'bg-neutral-800 text-neutral-300 rounded-tl-none'
                        }`}>
                            {m.text}
                        </div>
                    </div>
                ))}
            </div>

            <div className="p-4 border-t border-white/10 bg-black/20">
                <div className="relative">
                    <input 
                        type="text" 
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                        placeholder="Ask anything..."
                        className="w-full bg-neutral-900 border border-white/10 rounded-lg pl-4 pr-10 py-3 text-sm focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                    <button 
                        onClick={handleSend}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-cyan-600 rounded-md text-white hover:bg-cyan-500 transition-colors"
                    >
                        <Send size={14} />
                    </button>
                </div>
            </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
