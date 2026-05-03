import React, { useState } from 'react';
import type { Loan } from '../../lib/types';
import { Loading, Empty, Error } from '../Status';

interface LoanListProps {
  loans: Loan[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onReturn: (loanId: number) => Promise<void>;
  title?: string;
}

const LoanList: React.FC<LoanListProps> = ({ 
  loans, 
  loading, 
  error, 
  onRetry, 
  onReturn,
  title = '借阅记录'
}) => {
  const [returningId, setReturningId] = useState<number | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleReturn = async (loanId: number) => {
    if (!window.confirm('确认归还该图书？')) return;
    
    try {
      setReturningId(loanId);
      await onReturn(loanId);
      setSuccessMessage('归还成功！');
      setTimeout(() => setSuccessMessage(null), 2000);
    } catch (err) {
      console.error('归还失败:', err);
    } finally {
      setReturningId(null);
    }
  };

  // 计算逾期天数
  const getOverdueDays = (dueDate: string): number => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  // 获取到期状态徽章
  const getDueStatusBadge = (loan: Loan) => {
    const overdueDays = getOverdueDays(loan.due_date);
    
    if (loan.status === 'returned') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
          已归还
        </span>
      );
    }
    
    if (overdueDays > 0) {
      const severity = overdueDays > 14 ? 'high' : overdueDays > 7 ? 'medium' : 'low';
      const styles = {
        high: 'bg-red-100 text-red-800',
        medium: 'bg-orange-100 text-orange-800',
        low: 'bg-yellow-100 text-yellow-800'
      };
      
      return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[severity]}`}>
          逾期 {overdueDays} 天
        </span>
      );
    }
    
    // 即将到期（3天内）
    const daysUntilDue = Math.abs(overdueDays);
    if (daysUntilDue <= 3) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          即将到期 ({daysUntilDue}天)
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
        正常
      </span>
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
        <Loading message="加载借阅记录..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
        <Error title="加载失败" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (loans.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
        <Empty title="暂无借阅记录" description="还没有任何借阅记录" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          {successMessage && (
            <span className="text-sm text-green-600 font-medium">{successMessage}</span>
          )}
        </div>
      </div>
      
      <div className="divide-y divide-gray-100">
        {loans.map((loan) => {
          const overdueDays = getOverdueDays(loan.due_date);
          const isOverdue = loan.status !== 'returned' && overdueDays > 0;
          const isHighPriority = isOverdue && overdueDays > 14;
          
          return (
            <div 
              key={loan.id}
              className={`p-4 hover:bg-gray-50 transition-colors ${
                isHighPriority ? 'bg-red-50/30' :
                isOverdue ? 'bg-orange-50/30' :
                ''
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {loan.book?.title || `图书 #${loan.book_id}`}
                    </h4>
                    {getDueStatusBadge(loan)}
                  </div>
                  <p className="text-sm text-gray-500">
                    借阅人: {loan.borrower?.name || '未知'}
                    {loan.borrower?.phone && ` (${loan.borrower.phone})`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>借阅日期: {loan.borrow_date}</span>
                    <span>到期日期: {loan.due_date}</span>
                    {loan.deposit_amount > 0 && (
                      <span>押金: ¥{loan.deposit_amount.toFixed(2)}</span>
                    )}
                  </div>
                </div>
                
                {loan.status !== 'returned' && (
                  <button
                    onClick={() => handleReturn(loan.id)}
                    disabled={returningId === loan.id}
                    className="ml-4 px-3 py-1.5 text-sm text-green-700 bg-green-50 rounded-lg hover:bg-green-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                  >
                    {returningId === loan.id ? (
                      <>
                        <div className="w-3 h-3 border-2 border-green-700 border-t-transparent rounded-full animate-spin" />
                        <span>归还中</span>
                      </>
                    ) : (
                      '归还图书'
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LoanList;
