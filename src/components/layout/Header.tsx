'use client';

import { useAuth } from '@/contexts/AuthContext';
import { RoleSwitcher } from '@/components/ui/RoleGuard';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps) {
  const { user, isTeacher, isParent } = useAuth();
  const pathname = usePathname();

  const navItems = isTeacher
    ? [
        { href: '/', label: '消课记录', icon: '📋' },
        { href: '/students', label: '学生管理', icon: '👥' },
      ]
    : [
        { href: '/', label: '课时统计', icon: '📊' },
        { href: '/history', label: '学习记录', icon: '📚' },
      ];

  return (
    <header
      className={cn(
        'sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-100',
        className
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-accent-500 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-200">
              🎹
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">琴行课时管理</h1>
              <p className="text-xs text-gray-500">
                {isTeacher ? '教师工作台' : '家长查询系统'}
              </p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
                  pathname === item.href
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                )}
              >
                <span className="mr-1.5">{item.icon}</span>
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <RoleSwitcher />
            {user && (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-medium text-gray-900">{user.name}</span>
                  <span className="text-xs text-gray-500">{user.email}</span>
                </div>
                <img
                  src={user.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
                  alt={user.name}
                  className="w-10 h-10 rounded-full border-2 border-gray-100"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function MobileNav() {
  const { isTeacher } = useAuth();
  const pathname = usePathname();

  const navItems = isTeacher
    ? [
        { href: '/', label: '消课', icon: '📋' },
        { href: '/students', label: '学生', icon: '👥' },
      ]
    : [
        { href: '/', label: '统计', icon: '📊' },
        { href: '/history', label: '记录', icon: '📚' },
      ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-100 md:hidden">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-col items-center gap-0.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors',
              pathname === item.href
                ? 'text-primary-600'
                : 'text-gray-500'
            )}
          >
            <span className="text-xl">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
