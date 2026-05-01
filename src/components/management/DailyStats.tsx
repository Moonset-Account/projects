'use client';

import { useState, useEffect, useMemo } from 'react';
import { cn, formatCurrency, formatDate, formatTime } from '@/lib/utils';
import type { DailyStats, Booking, Transaction, PowerCutRecord } from '@/types';
import { BookingStatus, PowerStatus, TransactionType, UserRole } from '@prisma/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge, BookingStatusBadge, TransactionTypeBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  DollarSign,
  Users,
  CreditCard,
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Clock,
  ZapOff,
  Search,
  Filter,
  X,
} from 'lucide-react';
import { format, subDays, addDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface DailyStatsOverviewProps {
  stats: DailyStats;
  previousStats?: DailyStats;
  className?: string;
}

export function DailyStatsOverview({ stats, previousStats, className }: DailyStatsOverviewProps) {
  const calcTrend = (current: number, previous?: number) => {
    if (!previous || previous === 0) return { value: 0, isPositive: true };
    const percent = ((current - previous) / previous) * 100;
    return {
      value: Math.round(percent * 10) / 10,
      isPositive: percent >= 0,
    };
  };

  const revenueTrend = calcTrend(stats.totalRevenue, previousStats?.totalRevenue);
  const bookingsTrend = calcTrend(stats.totalBookings, previousStats?.totalBookings);
  const noShowTrend = calcTrend(stats.noShows, previousStats?.noShows);

  return (
    <div className={cn('grid grid-cols-2 lg:grid-cols-4 gap-4', className)}>
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500">今日营收</p>
            <div className="p-2 bg-success-50 rounded-lg">
              <DollarSign className="w-4 h-4 text-success-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(stats.totalRevenue)}</p>
          <div className={cn(
            'flex items-center gap-1 text-xs mt-1',
            revenueTrend.isPositive ? 'text-success-600' : 'text-danger-600'
          )}>
            {revenueTrend.isPositive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            <span>{Math.abs(revenueTrend.value)}%</span>
            <span className="text-gray-400">较昨日</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500">预订总数</p>
            <div className="p-2 bg-primary-50 rounded-lg">
              <Clock className="w-4 h-4 text-primary-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats.totalBookings}</p>
          <p className="text-xs text-gray-500 mt-1">
            完成 <span className="font-medium text-success-600">{stats.completedBookings}</span> 单
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500">爽约次数</p>
            <div className="p-2 bg-danger-50 rounded-lg">
              <Users className="w-4 h-4 text-danger-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-danger-600">{stats.noShows}</p>
          <div className={cn(
            'flex items-center gap-1 text-xs mt-1',
            noShowTrend.isPositive ? 'text-danger-600' : 'text-success-600'
          )}>
            {noShowTrend.isPositive ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            <span>{Math.abs(noShowTrend.value)}%</span>
            <span className="text-gray-400">较昨日</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-gray-500">异常断电</p>
            <div className="p-2 bg-warning-50 rounded-lg">
              <ZapOff className="w-4 h-4 text-warning-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-warning-600">{stats.powerCuts}</p>
          <p className="text-xs text-gray-500 mt-1">
            新增用户 <span className="font-medium text-success-600">{stats.newUsers}</span> 人
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

interface DateSelectorProps {
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  className?: string;
}

export function DateSelector({ selectedDate, onDateChange, className }: DateSelectorProps) {
  const goToPrevDay = () => onDateChange(subDays(selectedDate, 1));
  const goToNextDay = () => onDateChange(addDays(selectedDate, 1));
  const goToToday = () => onDateChange(new Date());

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd');

  return (
    <div className={cn('flex items-center justify-between bg-white rounded-xl p-3 border border-gray-100', className)}>
      <Button variant="ghost" size="sm" onClick={goToPrevDay}>
        <ChevronLeft className="w-4 h-4" />
      </Button>

      <div className="flex items-center gap-3">
        <Calendar className="w-4 h-4 text-primary-500" />
        <span className="text-sm font-medium text-gray-900">
          {format(selectedDate, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
        </span>
        {!isToday && (
          <Button variant="outline" size="sm" onClick={goToToday}>
            今天
          </Button>
        )}
      </div>

      <Button variant="ghost" size="sm" onClick={goToNextDay} disabled={isToday}>
        <ChevronRight className="w-4 h-4" />
      </Button>
    </div>
  );
}

interface BookingsListProps {
  bookings: Booking[];
  title?: string;
  className?: string;
}

export function BookingsList({ bookings, title = '订单流水', className }: BookingsListProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredBookings = useMemo(() => {
    if (!searchTerm) return bookings;
    const term = searchTerm.toLowerCase();
    return bookings.filter(b =>
      b.seat?.name.toLowerCase().includes(term) ||
      b.user?.name.toLowerCase().includes(term)
    );
  }, [bookings, searchTerm]);

  if (bookings.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">暂无订单记录</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{title}</CardTitle>
          <span className="text-xs text-gray-500">共 {bookings.length} 条</span>
        </div>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索座位号或用户名..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-base pl-10 pr-10 text-xs"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
          {filteredBookings.map(booking => (
            <div
              key={booking.id}
              className="p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">
                      座位 {booking.seat?.name}
                    </span>
                    <BookingStatusBadge status={booking.status} />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {booking.user?.name || '未知用户'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                    </span>
                  </div>
                  {booking.powerCutReason && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-warning-600 bg-warning-50 px-2 py-0.5 rounded-full w-fit">
                      <AlertTriangle className="w-3 h-3" />
                      {booking.powerCutReason}
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-900">
                    {formatCurrency(booking.totalPrice)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {booking.totalHours} 小时
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface TransactionsListProps {
  transactions: Transaction[];
  title?: string;
  className?: string;
}

export function TransactionsList({ transactions, title = '余额变动', className }: TransactionsListProps) {
  if (transactions.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">暂无交易记录</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{title}</CardTitle>
          <span className="text-xs text-gray-500">共 {transactions.length} 条</span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
          {transactions.map(txn => (
            <div key={txn.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <TransactionTypeBadge type={txn.type} amount={txn.amount} />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {txn.user?.name || '未知用户'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(txn.createdAt)}
                    </span>
                  </div>
                  {txn.description && (
                    <p className="text-xs text-gray-400 mt-1">{txn.description}</p>
                  )}
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">余额</div>
                  <div className="text-sm font-medium text-gray-900">
                    {formatCurrency(txn.balanceAfter)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

interface PowerCutRecordsListProps {
  records: PowerCutRecord[];
  className?: string;
}

export function PowerCutRecordsList({ records, className }: PowerCutRecordsListProps) {
  if (records.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="text-base">异常断电记录</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <ZapOff className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">暂无异常断电记录</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('border-warning-200', className)}>
      <CardHeader className="bg-warning-50 border-b border-warning-100 pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-warning-600" />
            <CardTitle className="text-base text-warning-900">异常断电记录</CardTitle>
          </div>
          <span className="text-xs text-warning-600 bg-warning-100 px-2 py-0.5 rounded-full">
            {records.length} 条
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-warning-100 max-h-96 overflow-y-auto">
          {records.map(record => (
            <div key={record.id} className="p-4 bg-warning-50/50 hover:bg-warning-50 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-900">
                      座位 {record.booking?.seat?.name}
                    </span>
                    <Badge variant="danger" size="sm">异常断电</Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {record.booking?.user?.name || '未知用户'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(record.cutAt)}
                    </span>
                  </div>
                  <div className="text-xs text-danger-600 bg-danger-50 px-3 py-1.5 rounded-lg">
                    {record.reason}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
