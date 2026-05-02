import React from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { getRoleName } from '@/lib/utils';
import { Role } from '@prisma/client';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { data: session } = useSession();
  const router = useRouter();

  const isActive = (path: string) => router.pathname === path;

  const teacherNavItems = [
    { path: '/attendance', label: '出勤管理', icon: '📋' },
    { path: '/leaves', label: '请假审批', icon: '📝' },
    { path: '/meals', label: '膳食管理', icon: '🍽️' },
  ];

  const parentNavItems = [
    { path: '/meals', label: '今日菜谱', icon: '🍽️' },
    { path: '/leaves', label: '请假申请', icon: '📝' },
  ];

  const navItems = session?.user.role === Role.TEACHER ? teacherNavItems : parentNavItems;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <span className="text-2xl">🏫</span>
              <span className="font-bold text-xl text-gray-900">阳光幼儿园</span>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center space-x-4">
              {session && (
                <div className="flex items-center space-x-3">
                  <div className="hidden sm:flex items-center space-x-2">
                    {session.user.avatar ? (
                      <img
                        src={session.user.avatar}
                        alt={session.user.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-primary-600 font-medium text-sm">
                          {session.user.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">{session.user.name}</p>
                      <p className="text-gray-500 text-xs">{getRoleName(session.user.role)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => signOut()}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    退出
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden z-40">
        <div className="flex justify-around py-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              className={`flex flex-col items-center py-2 px-4 ${
                isActive(item.path) ? 'text-primary-600' : 'text-gray-500'
              }`}
            >
              <span className="text-2xl">{item.icon}</span>
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>

      <div className="h-20 md:hidden"></div>
    </div>
  );
}
