import React from 'react';
import type { PopularBook } from '../../lib/types';
import { Loading, Empty, Error } from '../Status';

interface PopularBooksProps {
  books: PopularBook[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const PopularBooks: React.FC<PopularBooksProps> = ({ books, loading, error, onRetry }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">热门书籍</h3>
        <Loading message="加载统计数据..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">热门书籍</h3>
        <Error title="加载失败" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">热门书籍</h3>
        <Empty title="暂无数据" description="还没有借阅记录" />
      </div>
    );
  }

  // 计算最大借阅次数用于进度条
  const maxBorrowCount = Math.max(...books.map(b => b.borrowCount), 1);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <span className="mr-2">🔥</span>
          热门书籍 TOP 10
        </h3>
        <p className="text-sm text-gray-500 mt-1">按借阅次数统计</p>
      </div>
      
      <div className="p-6">
        <div className="space-y-4">
          {books.slice(0, 10).map((book, index) => {
            const percentage = (book.borrowCount / maxBorrowCount) * 100;
            
            return (
              <div key={book.id} className="group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center min-w-0">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs font-bold mr-3 ${
                      index === 0 ? 'bg-yellow-400 text-white' :
                      index === 1 ? 'bg-gray-300 text-white' :
                      index === 2 ? 'bg-amber-600 text-white' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                        {book.title}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {book.author || '未知作者'}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-gray-700 ml-4 flex-shrink-0">
                    {book.borrowCount} 次借阅
                  </span>
                </div>
                
                {/* 进度条 */}
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      index === 0 ? 'bg-gradient-to-r from-yellow-400 to-orange-400' :
                      index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                      index === 2 ? 'bg-gradient-to-r from-amber-500 to-amber-600' :
                      'bg-gradient-to-r from-blue-400 to-blue-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                
                {/* 标签 */}
                {book.tags && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {book.tags.split(',').filter(Boolean).map((tag, tagIndex) => (
                      <span 
                        key={tagIndex} 
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600"
                      >
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PopularBooks;
