'use client';

import { useState, useEffect, useMemo } from 'react';
import { cn, formatTime, getCountdown } from '@/lib/utils';
import type { Booking } from '@/types';
import { BookingStatus, PowerStatus } from '@prisma/client';
import { Badge, BookingStatusBadge, PowerStatusBadge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { Button, IconButton } from '@/components/ui/Button';
import { Clock, Zap, User, Bell, Pause, Play, RotateCcw, Trash2 } from 'lucide-react';

interface CountdownTimerProps {
  booking: Booking;
  onExtend?: (bookingId: string) => void;
  onEndEarly?: (bookingId: string) => void;
  onTogglePower?: (bookingId: string, powerOn: boolean) => void;
  onCancel?: (bookingId: string) => void;
  className?: string;
}

export function CountdownTimer({
  booking,
  onExtend,
  onEndEarly,
  onTogglePower,
  onCancel,
  className,
}: CountdownTimerProps) {
  const [countdown, setCountdown] = useState(() => getCountdown(booking.endTime));
  const [isPaused, setIsPaused] = useState(false);
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    if (isPaused || booking.status !== BookingStatus.ACTIVE) return;

    const timer = setInterval(() => {
      const newCountdown = getCountdown(booking.endTime);
      setCountdown(newCountdown);

      if (newCountdown.totalMinutes <= 15 && newCountdown.totalMinutes > 0) {
        setShowAlert(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [booking.endTime, booking.status, isPaused]);

  const isLowTime = countdown.totalMinutes <= 15 && !countdown.isExpired;

  const progressPercent = useMemo(() => {
    const totalMs = new Date(booking.endTime).getTime() - new Date(booking.startTime).getTime();
    const remainingMs = countdown.totalMinutes * 60 * 1000;
    return Math.max(0, Math.min(100, (remainingMs / totalMs) * 100));
  }, [booking.startTime, booking.endTime, countdown.totalMinutes]);

  const powerStatus = booking.seat?.powerStatus || PowerStatus.OFF;

  if (booking.status === BookingStatus.PENDING) {
    return (
      <Card className={cn('border-warning-200 bg-warning-50', className)}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-warning-100 rounded-lg">
                <Clock className="w-5 h-5 text-warning-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900">座位 {booking.seat?.name}</span>
                  <BookingStatusBadge status={booking.status} />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  预订时间: {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                </p>
              </div>
            </div>
            {onCancel && (
              <Button variant="danger" size="sm" onClick={() => onCancel(booking.id)}>
                取消预订
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (booking.status === BookingStatus.COMPLETED || booking.status === BookingStatus.CANCELLED) {
    return null;
  }

  return (
    <Card
      className={cn(
        'overflow-hidden transition-all',
        isLowTime ? 'border-warning-300' : 'border-success-200',
        className
      )}
    >
      {isLowTime && (
        <div className="bg-warning-100 px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2 text-warning-700">
            <Bell className="w-4 h-4 animate-bounce" />
            <span className="text-sm font-medium">剩余时间不足 15 分钟，请及时续费</span>
          </div>
          <button onClick={() => setShowAlert(false)} className="text-warning-600 hover:text-warning-700">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div
              className={cn(
                'relative w-20 h-20 rounded-full flex items-center justify-center transition-all',
                isLowTime
                  ? 'bg-warning-100 border-4 border-warning-200'
                  : 'bg-success-100 border-4 border-success-200'
              )}
            >
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="4"
                  className={cn(isLowTime ? 'stroke-warning-200' : 'stroke-success-200')}
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className={cn(
                    'transition-all duration-1000',
                    isLowTime ? 'stroke-warning-500' : 'stroke-success-500'
                  )}
                  strokeDasharray={201}
                  strokeDashoffset={201 - (201 * progressPercent) / 100}
                />
              </svg>
              <div className="text-center">
                <div className={cn('text-2xl font-bold', isLowTime ? 'text-warning-600' : 'text-success-600')}>
                  {countdown.hours}
                </div>
                <div className="text-xs text-gray-500">小时</div>
              </div>
              <div className="absolute right-1 text-center">
                <div className={cn('text-lg font-bold', isLowTime ? 'text-warning-600' : 'text-success-600')}>
                  {countdown.minutes.toString().padStart(2, '0')}
                </div>
                <div className="text-xs text-gray-500">分钟</div>
              </div>
            </div>
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">座位 {booking.seat?.name}</span>
              <BookingStatusBadge status={booking.status} />
              <PowerStatusBadge status={powerStatus} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
              <div className="flex items-center gap-1.5 text-gray-600">
                <User className="w-4 h-4" />
                <span>{booking.user?.name || '用户'}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600">
                <Clock className="w-4 h-4" />
                <span>
                  {formatTime(booking.startTime)} - {formatTime(booking.endTime)}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-600">
                <Zap className="w-4 h-4" />
                <span>电源: {powerStatus === PowerStatus.ON ? '已开启' : '已关闭'}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onTogglePower && (
              <IconButton
                variant={powerStatus === PowerStatus.ON ? 'success' : 'secondary'}
                size="sm"
                icon={<Zap className="w-4 h-4" />}
                ariaLabel={powerStatus === PowerStatus.ON ? '关闭电源' : '开启电源'}
                onClick={() => onTogglePower(booking.id, powerStatus !== PowerStatus.ON)}
              />
            )}
            <IconButton
              variant="secondary"
              size="sm"
              icon={isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              ariaLabel={isPaused ? '继续计时' : '暂停计时'}
              onClick={() => setIsPaused(!isPaused)}
            />
            {onExtend && (
              <Button variant="primary" size="sm" onClick={() => onExtend(booking.id)}>
                <RotateCcw className="w-4 h-4" />
                续费
              </Button>
            )}
            {onEndEarly && (
              <Button variant="danger" size="sm" onClick={() => onEndEarly(booking.id)}>
                结束
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface ActiveBookingsListProps {
  bookings: Booking[];
  onExtend?: (bookingId: string) => void;
  onEndEarly?: (bookingId: string) => void;
  onTogglePower?: (bookingId: string, powerOn: boolean) => void;
  onCancel?: (bookingId: string) => void;
  className?: string;
}

export function ActiveBookingsList({
  bookings,
  onExtend,
  onEndEarly,
  onTogglePower,
  onCancel,
  className,
}: ActiveBookingsListProps) {
  const activeBookings = bookings.filter(
    b => b.status === BookingStatus.ACTIVE || b.status === BookingStatus.PENDING
  );

  if (activeBookings.length === 0) {
    return null;
  }

  return (
    <div className={cn('space-y-3', className)}>
      <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
        <Clock className="w-5 h-5 text-primary-500" />
        正在进行的预订 ({activeBookings.length})
      </h3>
      {activeBookings
        .sort((a, b) => {
          if (a.status === BookingStatus.ACTIVE && b.status !== BookingStatus.ACTIVE) return -1;
          if (a.status !== BookingStatus.ACTIVE && b.status === BookingStatus.ACTIVE) return 1;
          return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
        })
        .map(booking => (
          <CountdownTimer
            key={booking.id}
            booking={booking}
            onExtend={onExtend}
            onEndEarly={onEndEarly}
            onTogglePower={onTogglePower}
            onCancel={onCancel}
          />
        ))}
    </div>
  );
}
