import SimpleEditor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/themes/prism-tomorrow.css';
import { useEffect, useCallback } from 'react';

// Handle default export issue
const Editor = (SimpleEditor as { default?: typeof SimpleEditor }).default || SimpleEditor;

interface ScriptEditorProps {
  value: string;
  onChange: (value: string) => void;
  onRun: () => void;
}

export function ScriptEditor({ value, onChange, onRun }: ScriptEditorProps) {
  // Keyboard shortcut: Ctrl+Enter to run
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      onRun();
    }
  }, [onRun]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const highlight = (code: string) => {
    return Prism.highlight(code, Prism.languages.javascript, 'javascript');
  };

  return (
    <div className="h-full flex flex-col bg-[#0d0d0d] border-r border-white/5">
      {/* Editor Header */}
      <div className="h-10 bg-[#0a0a0a] border-b border-white/5 flex items-center px-4 text-xs">
        <span className="text-cyan-500 font-bold">MODEL.js</span>
        <span className="ml-2 text-neutral-500">— Financial Script</span>
      </div>

      {/* Line Numbers + Editor */}
      <div className="flex-1 overflow-auto custom-scrollbar">
        <Editor
          value={value}
          onValueChange={onChange}
          highlight={highlight}
          padding={16}
          style={{
            fontFamily: '"JetBrains Mono", "Fira Code", monospace',
            fontSize: 13,
            lineHeight: 1.6,
            minHeight: '100%',
            backgroundColor: 'transparent',
          }}
          className="focus:outline-none"
          textareaClassName="focus:outline-none"
        />
      </div>
    </div>
  );
}
