import { Calendar, Dumbbell, Home, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavigationProps {
  currentPage: 'planner' | 'logs';
  onPageChange: (page: 'planner' | 'logs') => void;
}

export function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const navItems = [
    { id: 'planner' as const, label: '计划编排', icon: Dumbbell },
    { id: 'logs' as const, label: '训练日志', icon: Calendar },
  ];

  return (
    <nav className="fixed left-0 top-0 bottom-0 w-16 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 z-50">
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mb-8">
        <BarChart3 className="w-6 h-6 text-white" />
      </div>
      
      <div className="flex-1 flex flex-col items-center gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={cn(
                'w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 group relative',
                isActive
                  ? 'bg-primary-500/20 text-primary-400'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
              )}
              title={item.label}
            >
              <Icon className="w-5 h-5" />
              {isActive && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 w-1 h-6 bg-primary-500 rounded-r-full" />
              )}
              <span className="absolute left-full ml-3 px-2 py-1 bg-slate-800 text-slate-200 text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
