import React from 'react';
import { NavLink } from 'react-router-dom';
import { FileSpreadsheet, Printer, LayoutDashboard } from 'lucide-react';
import { cn } from '~/utils';

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}

function NavItem({ to, icon, label, badge }: NavItemProps) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
          isActive
            ? 'bg-primary-50 text-primary-700'
            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
        )
      }
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="ml-auto inline-flex items-center justify-center rounded-full bg-error-500 px-2 py-0.5 text-xs font-medium text-white">
          {badge}
        </span>
      )}
    </NavLink>
  );
}

export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 w-64 border-r border-gray-200 bg-white">
      <div className="flex h-16 items-center border-b border-gray-100 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">
            <span className="text-lg font-bold text-white">法</span>
          </div>
          <div>
            <h1 className="text-sm font-semibold text-gray-900">法务函打印中心</h1>
            <p className="text-xs text-gray-500">Legal Letter Center</p>
          </div>
        </div>
      </div>

      <nav className="space-y-1 px-3 py-4">
        <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-gray-400">
          工作台
        </p>
        
        <NavItem
          to="/import"
          icon={<FileSpreadsheet className="h-5 w-5" />}
          label="案件导入与核对"
          badge={12}
        />
        <NavItem
          to="/monitor"
          icon={<Printer className="h-5 w-5" />}
          label="打印监控看板"
          badge={3}
        />
        
        <div className="my-4 border-t border-gray-100" />
        
        <p className="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-gray-400">
          系统管理
        </p>
        
        <NavItem
          to="/dashboard"
          icon={<LayoutDashboard className="h-5 w-5" />}
          label="数据概览"
        />
      </nav>

      <div className="absolute bottom-0 left-0 right-0 border-t border-gray-100 p-4">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-gray-200 flex items-center justify-center">
            <span className="text-sm font-medium text-gray-600">管</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-gray-900">管理员</p>
            <p className="truncate text-xs text-gray-500">admin@company.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
