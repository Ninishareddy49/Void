import { useState } from 'react';
import { Variable, Hash, Type, Edit2, Check, X } from 'lucide-react';

interface VariableInspectorProps {
  variables: Array<{ name: string; value: string }>;
  onUpdateVariable?: (name: string, newValue: string) => void;
}

export function VariableInspector({ variables, onUpdateVariable }: VariableInspectorProps) {
  const [editingVar, setEditingVar] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const getTypeIcon = (value: string) => {
    if (value.match(/^[\d.,]+$/)) return <Hash size={12} className="text-cyan-400" />;
    if (value.match(/^['"]|`/)) return <Type size={12} className="text-yellow-400" />;
    return <Variable size={12} className="text-purple-400" />;
  };

  const startEdit = (name: string, currentValue: string) => {
    setEditingVar(name);
    setEditValue(currentValue);
  };

  const confirmEdit = () => {
    if (editingVar && onUpdateVariable) {
      onUpdateVariable(editingVar, editValue);
    }
    setEditingVar(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingVar(null);
    setEditValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') confirmEdit();
    if (e.key === 'Escape') cancelEdit();
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-8 bg-black/40 border-b border-white/5 flex items-center px-3 text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">
        <Variable size={12} className="mr-2 text-cyan-400" />
        Variables
        {onUpdateVariable && (
          <span className="ml-auto text-[9px] text-neutral-600 normal-case">Click to edit</span>
        )}
      </div>
      
      <div className="flex-1 overflow-auto custom-scrollbar p-2">
        {variables.length === 0 ? (
          <div className="text-neutral-600 text-[10px] p-2">
            No variables detected
          </div>
        ) : (
          <div className="space-y-1">
            {variables.map((v, i) => (
              <div 
                key={i}
                className="flex items-center gap-2 px-2 py-1.5 bg-white/[0.02] hover:bg-white/5 transition-colors text-[11px] group"
              >
                {getTypeIcon(v.value)}
                <span className="text-cyan-300 font-semibold min-w-[80px]">{v.name}</span>
                <span className="text-neutral-500">=</span>
                
                {editingVar === v.name ? (
                  <div className="flex-1 flex items-center gap-1">
                    <input
                      type="text"
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      autoFocus
                      className="flex-1 bg-neutral-800 border border-cyan-500/50 px-2 py-0.5 text-emerald-400 text-[11px] focus:outline-none"
                    />
                    <button 
                      onClick={confirmEdit}
                      className="p-0.5 text-emerald-400 hover:bg-emerald-500/20"
                    >
                      <Check size={12} />
                    </button>
                    <button 
                      onClick={cancelEdit}
                      className="p-0.5 text-red-400 hover:bg-red-500/20"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <>
                    <span 
                      className={`text-emerald-400 truncate flex-1 ${onUpdateVariable ? 'cursor-pointer hover:bg-white/10 px-1 -mx-1' : ''}`}
                      title={v.value}
                      onClick={() => onUpdateVariable && startEdit(v.name, v.value)}
                    >
                      {v.value}
                    </span>
                    {onUpdateVariable && (
                      <button 
                        onClick={() => startEdit(v.name, v.value)}
                        className="opacity-0 group-hover:opacity-100 p-0.5 text-neutral-500 hover:text-cyan-400 transition-opacity"
                      >
                        <Edit2 size={10} />
                      </button>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
