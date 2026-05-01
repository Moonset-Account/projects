'use client';

import { ReactNode, useState } from 'react';
import { Key, Server, Menu, X, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  {
    path: '/',
    label: '激活码管理',
    icon: Key,
    description: '批量生成与套餐配置',
  },
  {
    path: '/devices',
    label: '设备监测',
    icon: Server,
    description: '在线心跳与强制下线',
  },
];

export function Layout({ children }: LayoutProps) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen overflow-hidden">
        <aside
          className={`${
            sidebarOpen ? 'w-64' : 'w-20'
          } bg-white border-r border-gray-200 transition-all duration-300 flex flex-col`}
        >
          <div className="h-16 flex items-center justify-between px-4 border-b border-gray-100">
            {sidebarOpen && (
              <div className="flex items-center gap-2">
                <Key className="w-6 h-6 text-blue-600" />
                <span className="font-bold text-lg text-gray-900">授权管理</span>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? (
                <X className="w-5 h-5 text-gray-500" />
              ) : (
                <Menu className="w-5 h-5 text-gray-500" />
              )}
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`flex items-center gap-3 px-3 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.label}</p>
                      <p className="text-xs opacity-70 truncate">{item.description}</p>
                    </div>
                  )}
                  {sidebarOpen && isActive && (
                    <ChevronRight className="w-4 h-4 flex-shrink-0" />
                  )}
                </Link>
              );
            })}
          </nav>

          {sidebarOpen && (
            <div className="p-4 border-t border-gray-100">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">登录用户</p>
                <p className="font-medium text-gray-900 text-sm">管理员</p>
              </div>
            </div>
          )}
        </aside>

        <main className="flex-1 overflow-auto">
          <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 justify-between">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {navItems.find((item) => item.path === pathname)?.label || '系统'}
              </h1>
              <p className="text-sm text-gray-500">
                {navItems.find((item) => item.path === pathname)?.description || ''}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                系统正常
              </div>
            </div>
          </header>

          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
