'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileCheck, Calendar, Users, Home } from 'lucide-react';
import { clsx } from 'clsx';

const navigation = [
  { name: '首页', href: '/', icon: Home },
  { name: '月嫂档案', href: '/nannies', icon: FileCheck },
  { name: '面试档期', href: '/interviews', icon: Calendar },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2">
              <Users className="w-8 h-8 text-primary-600" />
              <span className="text-xl font-bold text-gray-900">月嫂管理系统</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || 
                (item.href !== '/' && pathname.startsWith(item.href));
              
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={clsx(
                    'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200',
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
