import React, { useState } from 'react';
import { PerspectiveToggle, type Perspective } from './PerspectiveToggle';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: 'timeline' | 'delivery';
  perspective: Perspective;
  onPerspectiveChange: (p: Perspective) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentPage, 
  perspective, 
  onPerspectiveChange 
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-rose-400 to-rose-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <div className="hidden sm:block">
                <h1 className="text-lg font-semibold text-gray-800">婚礼摄影管理系统</h1>
                <p className="text-xs text-gray-500">拍摄清单 · 成片交付</p>
              </div>
            </div>
            
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <a 
                href="/timeline"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === 'timeline' 
                    ? 'bg-rose-50 text-rose-600' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                婚礼流程
              </a>
              <a 
                href="/delivery"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  currentPage === 'delivery' 
                    ? 'bg-rose-50 text-rose-600' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                成片交付
              </a>
            </nav>
            
            {/* Perspective Toggle */}
            <div className="hidden lg:block">
              <PerspectiveToggle 
                perspective={perspective} 
                onPerspectiveChange={onPerspectiveChange} 
              />
            </div>
            
            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
          
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100">
              <nav className="flex flex-col gap-2 mb-4">
                <a 
                  href="/timeline"
                  className={`px-4 py-3 rounded-lg text-sm font-medium ${
                    currentPage === 'timeline' 
                      ? 'bg-rose-50 text-rose-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  📅 婚礼流程
                </a>
                <a 
                  href="/delivery"
                  className={`px-4 py-3 rounded-lg text-sm font-medium ${
                    currentPage === 'delivery' 
                      ? 'bg-rose-50 text-rose-600' 
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  📦 成片交付
                </a>
              </nav>
              
              <div className="pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-500 mb-2 px-4">视角切换</p>
                <div className="px-4">
                  <PerspectiveToggle 
                    perspective={perspective} 
                    onPerspectiveChange={(p) => {
                      onPerspectiveChange(p);
                      setMobileMenuOpen(false);
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </header>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-sm text-gray-500">
            © 2024 婚礼摄影管理系统 · 让每一个美好瞬间都被记录
          </p>
        </div>
      </footer>
    </div>
  );
};
