import React, { useState } from 'react';
import type { Book } from '../../lib/types';
import { Loading, Empty, Error } from '../Status';

interface BookListProps {
  books: Book[];
  loading: boolean;
  error: string | null;
  viewMode: 'table' | 'card';
  onViewModeChange: (mode: 'table' | 'card') => void;
  onBorrow: (book: Book) => void;
  onRefresh: () => void;
}

const BookList: React.FC<BookListProps> = ({ 
  books, 
  loading, 
  error, 
  viewMode, 
  onViewModeChange, 
  onBorrow,
  onRefresh
}) => {
  const getStatusBadge = (status: Book['status']) => {
    const styles = {
      available: 'bg-green-100 text-green-800',
      borrowed: 'bg-blue-100 text-blue-800',
      maintenance: 'bg-yellow-100 text-yellow-800',
      lost: 'bg-red-100 text-red-800'
    };
    
    const labels = {
      available: '可借',
      borrowed: '已借出',
      maintenance: '维护中',
      lost: '已丢失'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  if (loading) {
    return <Loading message="加载图书列表..." />;
  }

  if (error) {
    return <Error title="加载失败" message={error} onRetry={onRefresh} />;
  }

  if (books.length === 0) {
    return (
      <Empty 
        title="暂无图书" 
        description="还没有添加任何图书，点击上方按钮添加第一本图书"
      />
    );
  }

  // 表格视图
  if (viewMode === 'table') {
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                书名
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                作者
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ISBN
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                标签
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {books.map((book) => (
              <tr key={book.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-lg">📖</span>
                    </div>
                    <div className="ml-4">
                      <div className="text-sm font-medium text-gray-900">{book.title}</div>
                      <div className="text-sm text-gray-500">{book.publisher || '未知出版社'}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{book.author || '未知'}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900 font-mono">{book.isbn}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex flex-wrap gap-1">
                    {book.tags?.split(',').filter(Boolean).map((tag, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                        {tag.trim()}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(book.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {book.status === 'available' && (
                    <button
                      onClick={() => onBorrow(book)}
                      className="text-blue-600 hover:text-blue-900"
                    >
                      借阅登记
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  // 卡片视图（移动端友好）
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {books.map((book) => (
        <div key={book.id} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
          <div className="p-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center">
                <div className="h-12 w-12 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                  <span className="text-xl">📖</span>
                </div>
                <div className="ml-3 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 truncate">{book.title}</h3>
                  <p className="text-sm text-gray-500">{book.author || '未知作者'}</p>
                </div>
              </div>
              {getStatusBadge(book.status)}
            </div>
            
            <div className="mt-3">
              <div className="text-xs text-gray-500">
                <span className="font-medium">ISBN:</span> <span className="font-mono">{book.isbn}</span>
              </div>
              {book.publisher && (
                <div className="text-xs text-gray-500 mt-1">
                  <span className="font-medium">出版社:</span> {book.publisher}
                </div>
              )}
            </div>

            {book.tags && (
              <div className="mt-3 flex flex-wrap gap-1">
                {book.tags.split(',').filter(Boolean).map((tag, index) => (
                  <span key={index} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                    {tag.trim()}
                  </span>
                ))}
              </div>
            )}

            {book.status === 'available' && (
              <div className="mt-4 pt-3 border-t border-gray-100">
                <button
                  onClick={() => onBorrow(book)}
                  className="w-full inline-flex justify-center items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  借阅登记
                </button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default BookList;
