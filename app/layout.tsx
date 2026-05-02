import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import { Package, ClipboardCheck, LayoutDashboard, Settings } from 'lucide-react';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '电商退货售后工单处理系统',
  description: '电商退货售后工单处理与质检记录系统',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-50 flex">
          {/* Sidebar */}
          <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Package className="w-6 h-6 text-primary-600" />
                售后工单系统
              </h1>
              <p className="text-sm text-gray-500 mt-1">退货处理与质检管理</p>
            </div>
            
            <nav className="flex-1 p-4">
              <ul className="space-y-1">
                <li>
                  <Link 
                    href="/tickets" 
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors group"
                  >
                    <Package className="w-5 h-5 group-hover:text-primary-600" />
                    <span className="font-medium">工单管理</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/inspections" 
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors group"
                  >
                    <ClipboardCheck className="w-5 h-5 group-hover:text-primary-600" />
                    <span className="font-medium">质检记录</span>
                  </Link>
                </li>
                <li>
                  <Link 
                    href="/dashboard" 
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors group"
                  >
                    <LayoutDashboard className="w-5 h-5 group-hover:text-primary-600" />
                    <span className="font-medium">数据看板</span>
                  </Link>
                </li>
              </ul>
            </nav>
            
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-gray-500 hover:bg-gray-50 transition-colors cursor-pointer">
                <Settings className="w-5 h-5" />
                <span className="text-sm">系统设置</span>
              </div>
            </div>
          </aside>
          
          {/* Main Content */}
          <main className="flex-1 flex flex-col">
            <header className="bg-white border-b border-gray-200 px-8 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">电商退货售后管理系统</h2>
                  <p className="text-sm text-gray-500">高效处理退货工单，精准质检记录</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm font-medium">
                    <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse"></span>
                    系统运行正常
                  </div>
                </div>
              </div>
            </header>
            
            <div className="flex-1 p-8 overflow-auto">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
