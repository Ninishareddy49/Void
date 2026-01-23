import { motion } from 'framer-motion';
import { Smartphone, Globe, CreditCard, User, AlertTriangle } from 'lucide-react';

interface NetworkNode {
  id: string;
  type: string;
  label: string;
  risk?: boolean;
}

interface NetworkLink {
  source: string;
  target: string;
  strength: number;
}

interface NetworkGraphProps {
  data: {
    nodes: NetworkNode[];
    links: NetworkLink[];
  };
}

const NodeIcon = ({ type, size = 16, className }: { type: string, size?: number, className?: string }) => {
  switch (type) {
    case 'device': return <Smartphone size={size} className={className} />;
    case 'ip': return <Globe size={size} className={className} />;
    case 'card': return <CreditCard size={size} className={className} />;
    case 'user': return <User size={size} className={className} />;
    default: return <AlertTriangle size={size} className={className} />;
  }
};

export function NetworkGraph({ data }: NetworkGraphProps) {
  // Simple radial layout calculation
  // Center is 150, 150 (assuming 300x300 canvas)
  if (!data?.nodes || !data?.links) return <div className="p-4 text-xs text-gray-500 text-center">No network data available</div>;

  const centerX = 280; // Centered for ~600px blade width
  const centerY = 120;
  const radius = 80;

  const nodesWithPos = data.nodes.map((node, _) => {
    if (node.id === 'root') {
      return { ...node, x: centerX, y: centerY };
    }
    // Distribute others in a circle
    // We filter out root first to get index among children
    const childIndex = data.nodes.filter(n => n.id !== 'root').findIndex(n => n.id === node.id);
    const totalChildren = data.nodes.length - 1;
    const angle = (childIndex / totalChildren) * 2 * Math.PI;
    
    return {
      ...node,
      x: centerX + Math.cos(angle) * radius,
      y: centerY + Math.sin(angle) * radius
    };
  });

  return (
    <div className="relative w-full h-[240px] bg-[#030303] rounded-lg overflow-hidden border border-[#1a1a1a] group">
       {/* Background Grid */}
       <div className="absolute inset-0" style={{ 
        backgroundImage: 'radial-gradient(circle at center, #111 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        opacity: 0.5
      }} />

      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {/* Links */}
        {data.links.map((link, i) => {
            const source = nodesWithPos.find(n => n.id === link.source)!;
            const target = nodesWithPos.find(n => n.id === link.target)!;
            return (
                <motion.line
                    key={i}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    x1={source.x}
                    y1={source.y}
                    x2={target.x}
                    y2={target.y}
                    stroke={target.risk ? "#ef4444" : "#3b82f6"} // Red if risky, blue otherwise
                    strokeWidth={target.risk ? 2 : 1}
                    strokeOpacity={0.4}
                />
            );
        })}
      </svg>

      {/* Nodes (rendered as HTML for easier interaction/icons) */}
      {nodesWithPos.map((node, i) => (
        <motion.div
            key={node.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: i * 0.1 + 0.2 }}
            className={`
                absolute w-8 h-8 -ml-4 -mt-4 rounded-full flex items-center justify-center border-2 z-10 cursor-pointer
                hover:scale-110 transition-transform shadow-lg
                ${node.risk 
                    ? 'bg-red-500/20 border-red-500 text-red-500 shadow-red-500/20' 
                    : node.type === 'user' 
                        ? 'bg-white/10 border-white text-white'
                        : 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-blue-500/20'
                }
            `}
            style={{ left: node.x, top: node.y }}
        >
            <NodeIcon type={node.type} size={14} />
            
            {/* Tooltip */}
            <div className={`
                absolute top-full mt-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black border border-[#333] 
                rounded text-[10px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20
            `}>
                {node.label}
                {node.risk && <span className="ml-1 text-red-500 font-bold">WARNING</span>}
            </div>
        </motion.div>
      ))}
      
      <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 border border-white/10 rounded backdrop-blur-sm">
        <div className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Entity Graph</div>
      </div>
    </div>
  );
}
