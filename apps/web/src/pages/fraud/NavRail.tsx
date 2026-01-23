import { 
  LayoutGrid, 
  FolderOpen, 
  ShieldAlert, 
  Settings, 
  Search,
  Activity,
  Users
} from 'lucide-react';

interface NavRailProps {
  activeView: 'queue' | 'cases' | 'rules';
  onViewChange: (view: 'queue' | 'cases' | 'rules') => void;
}

export function NavRail({ activeView, onViewChange }: NavRailProps) {
  const navItems = [
    { id: 'queue', icon: Activity, label: 'Live Queue' },
    { id: 'cases', icon: FolderOpen, label: 'Case Files' },
    { id: 'rules', icon: ShieldAlert, label: 'Rule Engine' },
  ] as const;

  return (
    <div className="w-14 bg-[#0A0A0A] border-r border-[#1a1a1a] flex flex-col items-center py-4 gap-4 z-30">
      {/* Brand Icon */}
      <div className="w-8 h-8 bg-cyan-500/10 rounded flex items-center justify-center text-cyan-500 mb-4">
        <ShieldAlert size={18} />
      </div>

      {/* Navigation Items */}
      <div className="flex flex-col gap-2 w-full px-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`
              w-10 h-10 rounded flex items-center justify-center transition-all relative group
              ${activeView === item.id 
                ? 'bg-white/10 text-white' 
                : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'}
            `}
          >
            <item.icon size={20} className="stroke-[1.5]" />
            
            {/* Active Indicator */}
            {activeView === item.id && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-cyan-500 rounded-r" />
            )}

            {/* Tooltip */}
            <div className="absolute left-12 px-2 py-1 bg-[#1a1a1a] border border-[#333] text-xs text-gray-300 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              {item.label}
            </div>
          </button>
        ))}
      </div>

      <div className="flex-1" />

      {/* Bottom Actions */}
      <div className="flex flex-col gap-2 mb-2">
        <button className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white transition-colors">
          <Search size={20} strokeWidth={1.5} />
        </button>
        <button className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-white transition-colors">
          <Settings size={20} strokeWidth={1.5} />
        </button>
        
        {/* User Avatar Placeholder */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 mt-2 opacity-80 hover:opacity-100 cursor-pointer" />
      </div>
    </div>
  );
}
