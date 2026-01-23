import { useState, useRef, useCallback, type ReactNode } from 'react';

interface ResizablePanelProps {
  children: ReactNode;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  position: 'left' | 'right';
  className?: string;
}

export function ResizablePanel({ 
  children, 
  defaultWidth = 250, 
  minWidth = 50, 
  maxWidth = 600,
  position,
  className = ''
}: ResizablePanelProps) {
  const [width, setWidth] = useState(defaultWidth);
  const isResizing = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const startX = e.clientX;
    const startWidth = width;

    const doResize = (moveEvent: MouseEvent) => {
      if (!isResizing.current) return;
      
      const delta = position === 'left' 
        ? moveEvent.clientX - startX 
        : startX - moveEvent.clientX;
      
      const newWidth = Math.min(maxWidth, Math.max(minWidth, startWidth + delta));
      setWidth(newWidth);
    };

    const stopResize = () => {
      isResizing.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
    };

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  }, [width, minWidth, maxWidth, position]);

  return (
    <div 
      ref={panelRef}
      className={`relative flex-shrink-0 ${className}`}
      style={{ width }}
    >
      {children}
      
      {/* Resize Handle */}
      <div
        onMouseDown={startResize}
        className={`absolute top-0 ${position === 'left' ? 'right-0' : 'left-0'} w-1 h-full cursor-col-resize group z-20`}
      >
        <div className="w-full h-full bg-transparent hover:bg-cyan-500/50 transition-colors" />
      </div>
    </div>
  );
}

interface HorizontalResizablePanelProps {
  children: ReactNode;
  defaultHeight?: number;
  minHeight?: number;
  maxHeight?: number;
  className?: string;
}

export function HorizontalResizablePanel({ 
  children, 
  defaultHeight = 150, 
  minHeight = 50, 
  maxHeight = 400,
  className = ''
}: HorizontalResizablePanelProps) {
  const [height, setHeight] = useState(defaultHeight);
  const isResizing = useRef(false);

  const startResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';

    const startY = e.clientY;
    const startHeight = height;

    const doResize = (moveEvent: MouseEvent) => {
      if (!isResizing.current) return;
      const delta = startY - moveEvent.clientY;
      const newHeight = Math.min(maxHeight, Math.max(minHeight, startHeight + delta));
      setHeight(newHeight);
    };

    const stopResize = () => {
      isResizing.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', doResize);
      document.removeEventListener('mouseup', stopResize);
    };

    document.addEventListener('mousemove', doResize);
    document.addEventListener('mouseup', stopResize);
  }, [height, minHeight, maxHeight]);

  return (
    <div 
      className={`relative flex-shrink-0 ${className}`}
      style={{ height }}
    >
      {/* Resize Handle */}
      <div
        onMouseDown={startResize}
        className="absolute top-0 left-0 right-0 h-1 cursor-row-resize group z-20"
      >
        <div className="w-full h-full bg-transparent hover:bg-cyan-500/50 transition-colors" />
      </div>
      
      {children}
    </div>
  );
}
