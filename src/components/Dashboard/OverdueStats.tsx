import React from 'react';
import type { OverdueStats } from '../../lib/types';

interface OverdueStatsProps {
  stats: OverdueStats | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const OverdueStatsCard: React.FC<OverdueStatsProps> = ({ stats, loading, error, onRetry }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">逾期统计</h3>
        <div className="flex items-center justify-center py-8">
          <div className="w-8 h-8 border-3 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">逾期统计</h3>
        <div className="text-center py-4">
          <p className="text-sm text-red-600 mb-2">{error || '加载失败'}</p>
          <button
            onClick={onRetry}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-red-50 to-orange-50">
        <h3 className="text-lg font-medium text-gray-900 flex items-center">
          <span className="mr-2">⚠️</span>
          逾期统计
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          当前共有 <span className="font-bold text-red-600">{stats.totalOverdue}</span> 本图书逾期
        </p>
      </div>
      
      <div className="p-6">
        {/* 按逾期天数分布 */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">逾期天数分布</h4>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-yellow-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-yellow-600">{stats.overdueByDays['1-7']}</p>
              <p className="text-xs text-yellow-700 mt-1">1-7天</p>
            </div>
            <div className="bg-orange-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.overdueByDays['8-14']}</p>
              <p className="text-xs text-orange-700 mt-1">8-14天</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-red-600">{stats.overdueByDays['15+']}</p>
              <p className="text-xs text-red-700 mt-1">15天以上</p>
            </div>
          </div>
        </div>

        {/* 逾期排行 */}
        {stats.topOverdueBooks.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">逾期排行 TOP 5</h4>
            <div className="space-y-3">
              {stats.topOverdueBooks.slice(0, 5).map((book, index) => (
                <div 
                  key={book.bookId}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    index === 0 ? 'bg-red-50 border border-red-100' :
                    index === 1 ? 'bg-orange-50 border border-orange-100' :
                    index === 2 ? 'bg-yellow-50 border border-yellow-100' :
                    'bg-gray-50'
                  }`}
                >
                  <div className="flex items-center">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold mr-3 ${
                      index === 0 ? 'bg-red-500 text-white' :
                      index === 1 ? 'bg-orange-500 text-white' :
                      index === 2 ? 'bg-yellow-500 text-white' :
                      'bg-gray-300 text-gray-600'
                    }`}>
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{book.title}</p>
                      <p className="text-xs text-gray-500">借阅人: {book.borrowerName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${
                      book.overdueDays > 14 ? 'text-red-600' :
                      book.overdueDays > 7 ? 'text-orange-600' :
                      'text-yellow-600'
                    }`}>
                      逾期 {book.overdueDays} 天
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OverdueStatsCard;
