import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '奢侈品鉴定证书系统',
  description: '二手奢侈品鉴定证书生成与防伪查询系统',
  keywords: ['奢侈品', '鉴定证书', '防伪查询', '正品验证'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className={`${inter.className} min-h-screen bg-gray-50`}>
        <header className="bg-luxury-dark text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-luxury-gold rounded-full flex items-center justify-center">
                <span className="text-luxury-dark font-bold text-lg">鉴</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">奢侈品鉴定证书系统</h1>
                <p className="text-xs text-gray-400">Luxury Authentication Certificate</p>
              </div>
            </div>
            <nav className="hidden md:flex items-center space-x-6">
              <a href="/" className="hover:text-luxury-gold transition-colors">
                首页
              </a>
              <a href="/admin/certificates" className="hover:text-luxury-gold transition-colors">
                证书管理
              </a>
              <a href="/verify" className="hover:text-luxury-gold transition-colors">
                证书查询
              </a>
            </nav>
          </div>
        </header>
        <main className="min-h-[calc(100vh-160px)]">
          {children}
        </main>
        <footer className="bg-luxury-dark text-white py-8 mt-auto">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h3 className="text-lg font-bold mb-3 text-luxury-gold">关于我们</h3>
                <p className="text-gray-400 text-sm">
                  专业的奢侈品鉴定服务平台，为您提供权威、可靠的鉴定证书。
                </p>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-3 text-luxury-gold">快速链接</h3>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li><a href="/" className="hover:text-luxury-gold transition-colors">首页</a></li>
                  <li><a href="/verify" className="hover:text-luxury-gold transition-colors">证书查询</a></li>
                  <li><a href="/admin/certificates" className="hover:text-luxury-gold transition-colors">证书管理</a></li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold mb-3 text-luxury-gold">联系方式</h3>
                <ul className="space-y-2 text-sm text-gray-400">
                  <li>客服热线：400-888-8888</li>
                  <li>邮箱：support@luxury-auth.com</li>
                  <li>工作时间：周一至周五 9:00-18:00</li>
                </ul>
              </div>
            </div>
            <div className="border-t border-gray-700 mt-8 pt-4 text-center text-xs text-gray-500">
              <p>© 2024 奢侈品鉴定证书系统 - Luxury Authentication Certificate System. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
