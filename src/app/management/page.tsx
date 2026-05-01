'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  formatDate,
  formatCurrency,
  formatTime,
} from '@/lib/utils';
import {
  mockDailyStats,
  mockBookings,
  mockTransactions,
  mockPowerCutRecords,
  mockSections,
  mockSeats,
  mockUsers,
} from '@/lib/mockData';
import type { DailyStats, Booking, Transaction, PowerCutRecord, User } from '@/types';
import { BookingStatus, TransactionType, UserRole } from '@prisma/client';
import { useAuth, RoleGuard } from '@/contexts/AuthContext';
import { Loading } from '@/components/ui/Loading';
import { Empty, EmptyTransactions, EmptyBookings } from '@/components/ui/Empty';
import { Error, PermissionError } from '@/components/ui/Error';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, UserRoleBadge, TransactionTypeBadge } from '@/components/ui/Badge';
import {
  DailyStatsOverview,
  DateSelector,
  BookingsList,
  TransactionsList,
  PowerCutRecordsList,
} from '@/components/management/DailyStats';
import {
  LayoutDashboard,
  DollarSign,
  Users,
  CreditCard,
  AlertTriangle,
  RefreshCw,
  Search,
  Filter,
  Plus,
  ChevronDown,
  ChevronUp,
  X,
} from 'lucide-react';
import { format, startOfDay, isSameDay, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

enum TabType {
  OVERVIEW = 'overview',
  BOOKINGS = 'bookings',
  TRANSACTIONS = 'transactions',
  POWER_CUTS = 'power_cuts',
}

export default function ManagementPage() {
  const { userRole, isManager, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeTab, setActiveTab] = useState<TabType>(TabType.OVERVIEW);
  const [searchTerm, setSearchTerm] = useState('');

  const [stats, setStats] = useState<DailyStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [powerCutRecords, setPowerCutRecords] = useState<PowerCutRecord[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 600));

      const dateStr = format(selectedDate, 'yyyy-MM-dd');

      const dayStats = mockDailyStats.find(s => s.date === dateStr) || {
        date: dateStr,
        totalRevenue: 0,
        totalBookings: 0,
        completedBookings: 0,
        noShows: 0,
        powerCuts: 0,
        newUsers: 0,
        totalDeposits: 0,
      };
      setStats(dayStats);

      const dayBookings = mockBookings.filter(b => {
        const bookingDate = format(new Date(b.createdAt), 'yyyy-MM-dd');
        return bookingDate === dateStr;
      });
      setBookings(dayBookings);

      const dayTransactions = mockTransactions.filter(t => {
        const txnDate = format(new Date(t.createdAt), 'yyyy-MM-dd');
        return txnDate === dateStr;
      });
      setTransactions(dayTransactions);

      const dayPowerCuts = mockPowerCutRecords.filter(r => {
        const cutDate = format(new Date(r.cutAt), 'yyyy-MM-dd');
        return cutDate === dateStr;
      });
      setPowerCutRecords(dayPowerCuts);

      setUsers(mockUsers);
    } catch (err) {
      setError('加载数据失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const previousStats = useMemo(() => {
    const prevDate = format(subDays(selectedDate, 1), 'yyyy-MM-dd');
    return mockDailyStats.find(s => s.date === prevDate);
  }, [selectedDate]);

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    const term = searchTerm.toLowerCase();
    return users.filter(u =>
      u.name.toLowerCase().includes(term) ||
      u.phone.includes(term) ||
      (u.email && u.email.toLowerCase().includes(term))
    );
  }, [users, searchTerm]);

  const tabs = [
    { id: TabType.OVERVIEW, label: '营业概览', icon: LayoutDashboard },
    { id: TabType.BOOKINGS, label: '订单流水', icon: DollarSign },
    { id: TabType.TRANSACTIONS, label: '余额变动', icon: CreditCard },
    { id: TabType.POWER_CUTS, label: '异常记录', icon: AlertTriangle },
  ];

  if (!isManager) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <PermissionError />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" text="加载中..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Error
          title="加载失败"
          description={error}
          onRetry={fetchData}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">运营管理</h1>
              <p className="text-gray-500">查看收入日报、订单流水、用户余额与异常记录</p>
            </div>
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCw className="w-4 h-4 mr-1.5" />
              刷新
            </Button>
          </div>
        </div>

        <DateSelector
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          className="mb-6"
        />

        {stats && (
          <DailyStatsOverview
            stats={stats}
            previousStats={previousStats}
            className="mb-6"
          />
        )}

        <Card className="mb-6">
          <div className="flex overflow-x-auto border-b border-gray-100">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-2 px-6 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px',
                    isActive
                      ? 'text-primary-600 border-primary-500'
                      : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {tab.id === TabType.POWER_CUTS && powerCutRecords.length > 0 && (
                    <span className="px-2 py-0.5 text-xs bg-danger-100 text-danger-600 rounded-full">
                      {powerCutRecords.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {activeTab === TabType.OVERVIEW && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Users className="w-5 h-5 text-primary-500" />
                用户余额概览
              </h3>
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                    {filteredUsers.map(u => (
                      <div key={u.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-primary-600">
                                {u.name.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900">{u.name}</span>
                                <UserRoleBadge role={u.role} size="sm" />
                              </div>
                              <p className="text-xs text-gray-500">{u.phone}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-gray-900">
                              {formatCurrency(u.balance)}
                            </div>
                            <p className="text-xs text-gray-500">当前余额</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <LayoutDashboard className="w-5 h-5 text-success-500" />
                实时座位状态
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {mockSections.map(section => {
                  const sectionSeats = mockSeats.filter(s => s.sectionId === section.id);
                  const occupiedSeats = sectionSeats.filter(s =>
                    mockBookings.find(b => b.seatId === s.id && b.status === BookingStatus.ACTIVE)
                  );
                  const availableSeats = sectionSeats.length - occupiedSeats.length;

                  return (
                    <Card key={section.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: section.color || '#6b7280' }}
                          />
                          <span className="font-medium text-gray-900">{section.name}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-center">
                          <div className="p-2 bg-success-50 rounded-lg">
                            <div className="text-xl font-bold text-success-600">{availableSeats}</div>
                            <div className="text-xs text-gray-500">可用</div>
                          </div>
                          <div className="p-2 bg-warning-50 rounded-lg">
                            <div className="text-xl font-bold text-warning-600">{occupiedSeats.length}</div>
                            <div className="text-xs text-gray-500">使用中</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === TabType.BOOKINGS && (
          <BookingsList bookings={bookings} title="订单流水" />
        )}

        {activeTab === TabType.TRANSACTIONS && (
          <TransactionsList transactions={transactions} title="余额变动" />
        )}

        {activeTab === TabType.POWER_CUTS && (
          <PowerCutRecordsList records={powerCutRecords} />
        )}
      </div>
    </div>
  );
}
