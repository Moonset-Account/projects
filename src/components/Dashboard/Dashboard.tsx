import React, { useState, useEffect, useCallback } from 'react';
import type { Loan, Event, Shift, OverdueStats, PopularBook } from '../../lib/types';
import OverdueStatsCard from './OverdueStats';
import LoanList from './LoanList';
import PopularBooks from './PopularBooks';
import EventList from './EventList';
import ShiftSchedule from './ShiftSchedule';

const Dashboard: React.FC = () => {
  // 状态
  const [activeTab, setActiveTab] = useState<'all' | 'overdue'>('all');
  const [overdueStats, setOverdueStats] = useState<OverdueStats | null>(null);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [popularBooks, setPopularBooks] = useState<PopularBook[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  
  // 加载状态
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingLoans, setLoadingLoans] = useState(true);
  const [loadingBooks, setLoadingBooks] = useState(true);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingShifts, setLoadingShifts] = useState(true);
  
  // 错误状态
  const [errorStats, setErrorStats] = useState<string | null>(null);
  const [errorLoans, setErrorLoans] = useState<string | null>(null);
  const [errorBooks, setErrorBooks] = useState<string | null>(null);
  const [errorEvents, setErrorEvents] = useState<string | null>(null);
  const [errorShifts, setErrorShifts] = useState<string | null>(null);

  // 获取逾期统计
  const fetchOverdueStats = useCallback(async () => {
    try {
      setLoadingStats(true);
      setErrorStats(null);
      
      const response = await fetch('/api/stats/overdue');
      const data = await response.json();
      
      if (data.success) {
        setOverdueStats(data.data);
      } else {
        setErrorStats(data.error || '加载失败');
      }
    } catch (err) {
      setErrorStats(err instanceof Error ? err.message : '网络错误');
    } finally {
      setLoadingStats(false);
    }
  }, []);

  // 获取借阅记录
  const fetchLoans = useCallback(async (status?: string) => {
    try {
      setLoadingLoans(true);
      setErrorLoans(null);
      
      const params = new URLSearchParams();
      if (status && status !== 'all') {
        params.append('status', status === 'overdue' ? 'overdue' : 'active');
      }
      params.append('pageSize', '50');
      
      const response = await fetch(`/api/loans?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setLoans(data.data.loans);
      } else {
        setErrorLoans(data.error || '加载失败');
      }
    } catch (err) {
      setErrorLoans(err instanceof Error ? err.message : '网络错误');
    } finally {
      setLoadingLoans(false);
    }
  }, []);

  // 获取热门书籍
  const fetchPopularBooks = useCallback(async () => {
    try {
      setLoadingBooks(true);
      setErrorBooks(null);
      
      const response = await fetch('/api/stats/popular-books');
      const data = await response.json();
      
      if (data.success) {
        setPopularBooks(data.data);
      } else {
        setErrorBooks(data.error || '加载失败');
      }
    } catch (err) {
      setErrorBooks(err instanceof Error ? err.message : '网络错误');
    } finally {
      setLoadingBooks(false);
    }
  }, []);

  // 获取活动列表
  const fetchEvents = useCallback(async () => {
    try {
      setLoadingEvents(true);
      setErrorEvents(null);
      
      const response = await fetch('/api/events');
      const data = await response.json();
      
      if (data.success) {
        setEvents(data.data);
      } else {
        setErrorEvents(data.error || '加载失败');
      }
    } catch (err) {
      setErrorEvents(err instanceof Error ? err.message : '网络错误');
    } finally {
      setLoadingEvents(false);
    }
  }, []);

  // 获取值班表
  const fetchShifts = useCallback(async () => {
    try {
      setLoadingShifts(true);
      setErrorShifts(null);
      
      const response = await fetch('/api/shifts');
      const data = await response.json();
      
      if (data.success) {
        setShifts(data.data);
      } else {
        setErrorShifts(data.error || '加载失败');
      }
    } catch (err) {
      setErrorShifts(err instanceof Error ? err.message : '网络错误');
    } finally {
      setLoadingShifts(false);
    }
  }, []);

  // 处理归还图书
  const handleReturn = async (loanId: number): Promise<void> => {
    try {
      const response = await fetch(`/api/loans/${loanId}/return`, {
        method: 'POST',
      });
      const data = await response.json();
      
      if (data.success) {
        // 刷新数据
        fetchLoans(activeTab === 'overdue' ? 'overdue' : 'all');
        fetchOverdueStats();
      } else {
        throw new Error(data.error || '归还失败');
      }
    } catch (err) {
      throw err;
    }
  };

  // 处理活动报名
  const handleEventRegister = async (
    eventId: number, 
    data: { name: string; phone: string; email: string }
  ): Promise<void> => {
    try {
      const response = await fetch(`/api/events/${eventId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      
      if (result.success) {
        // 刷新活动列表
        fetchEvents();
      } else {
        throw new Error(result.error || '报名失败');
      }
    } catch (err) {
      throw err;
    }
  };

  // 初始化数据
  useEffect(() => {
    fetchOverdueStats();
    fetchPopularBooks();
    fetchEvents();
    fetchShifts();
  }, [fetchOverdueStats, fetchPopularBooks, fetchEvents, fetchShifts]);

  // 根据 tab 切换获取不同的借阅记录
  useEffect(() => {
    fetchLoans(activeTab);
  }, [fetchLoans, activeTab]);

  // 过滤借阅记录 - 如果是 overdue tab，只显示逾期的
  const filteredLoans = activeTab === 'overdue'
    ? loans.filter(loan => {
        const today = new Date();
        const dueDate = new Date(loan.due_date);
        return loan.status === 'overdue' || (loan.status === 'active' && dueDate < today);
      })
    : loans.filter(loan => loan.status !== 'returned');

  return (
    <div className="space-y-6">
      {/* 第一行：统计卡片 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 逾期统计 */}
        <OverdueStatsCard
          stats={overdueStats}
          loading={loadingStats}
          error={errorStats}
          onRetry={fetchOverdueStats}
        />
        
        {/* 热门书籍 */}
        <PopularBooks
          books={popularBooks}
          loading={loadingBooks}
          error={errorBooks}
          onRetry={fetchPopularBooks}
        />
      </div>

      {/* 第二行：借阅记录 */}
      <div>
        {/* Tab 切换 */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            全部借阅
          </button>
          <button
            onClick={() => setActiveTab('overdue')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
              activeTab === 'overdue'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            逾期提醒
            {overdueStats?.totalOverdue ? (
              <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-bold rounded-full bg-white bg-opacity-20">
                {overdueStats.totalOverdue}
              </span>
            ) : null}
          </button>
        </div>

        {/* 借阅记录列表 */}
        <LoanList
          loans={filteredLoans}
          loading={loadingLoans}
          error={errorLoans}
          onRetry={() => fetchLoans(activeTab)}
          onReturn={handleReturn}
          title={activeTab === 'overdue' ? '逾期记录' : '当前借阅'}
        />
      </div>

      {/* 第三行：活动和值班表 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 阅读活动 */}
        <EventList
          events={events}
          loading={loadingEvents}
          error={errorEvents}
          onRetry={fetchEvents}
          onRegister={handleEventRegister}
        />
        
        {/* 志愿者值班表 */}
        <ShiftSchedule
          shifts={shifts}
          loading={loadingShifts}
          error={errorShifts}
          onRetry={fetchShifts}
        />
      </div>
    </div>
  );
};

export default Dashboard;
