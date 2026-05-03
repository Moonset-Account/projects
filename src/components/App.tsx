import React, { useState } from 'react';
import Navigation from './Layout/Navigation';
import { BookManagement } from './Books';
import { Dashboard } from './Dashboard';

type Page = 'books' | 'dashboard';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('books');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <Navigation 
        currentPage={currentPage}
        onPageChange={(page) => setCurrentPage(page)}
      />
      
      {/* 主内容区域 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentPage === 'books' ? (
          <BookManagement />
        ) : (
          <Dashboard />
        )}
      </main>
      
      {/* 页脚 */}
      <footer className="bg-white border-t border-gray-100 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-gray-500">
            社区共享书屋借阅与逾期提醒系统 © 2026
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
