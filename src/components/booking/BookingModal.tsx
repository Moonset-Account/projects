'use client';

import { useState, useEffect } from 'react';
import { cn, formatCurrency, formatTime, getTimeSlotOptions } from '@/lib/utils';
import type { Seat, User, Booking } from '@/types';
import { PowerStatus, BookingStatus } from '@prisma/client';
import { Badge, PowerStatusBadge, BookingStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/Card';
import { LoadingOverlay } from '@/components/ui/Loading';
import {
  X,
  Clock,
  Zap,
  User,
  CreditCard,
  Check,
  AlertTriangle,
  Calendar,
  MapPin,
  DollarSign,
} from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  seat: Seat | null;
  currentUser: User | null;
  selectedDate: string;
  startTime: number;
  duration: number;
  onConfirm: (bookingData: {
    seatId: string;
    date: string;
    startTime: number;
    duration: number;
    useBalance: boolean;
  }) => Promise<void>;
}

export function BookingModal({
  isOpen,
  onClose,
  seat,
  currentUser,
  selectedDate,
  startTime,
  duration,
  onConfirm,
}: BookingModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [useBalance, setUseBalance] = useState(true);
  const [step, setStep] = useState<'select' | 'confirm' | 'success'>('select');

  const timeSlotOptions = getTimeSlotOptions();
  const durationOptions = [
    { label: '1 小时', value: 1 },
    { label: '2 小时', value: 2 },
    { label: '3 小时', value: 3 },
    { label: '4 小时', value: 4 },
    { label: '半天 (4.5 小时)', value: 4.5 },
    { label: '全天 (8 小时)', value: 8 },
  ];

  const [localStartTime, setLocalStartTime] = useState(startTime);
  const [localDuration, setLocalDuration] = useState(duration);

  useEffect(() => {
    if (isOpen) {
      setStep('select');
      setLocalStartTime(startTime);
      setLocalDuration(duration);
      setUseBalance(true);
    }
  }, [isOpen, startTime, duration]);

  if (!isOpen || !seat) return null;

  const totalPrice = seat.pricePerHour * localDuration;
  const endTime = localStartTime + localDuration;
  const userBalance = currentUser?.balance || 0;
  const canUseBalance = userBalance >= totalPrice;

  const handleConfirm = async () => {
    if (!seat) return;

    setIsLoading(true);
    try {
      await onConfirm({
        seatId: seat.id,
        date: selectedDate,
        startTime: localStartTime,
        duration: localDuration,
        useBalance,
      });
      setStep('success');
    } catch (error) {
      console.error('Booking failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep('select');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        <LoadingOverlay visible={isLoading} text="处理中..." />

        <div className="sticky top-0 bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            {step === 'select' && <Clock className="w-5 h-5 text-primary-500" />}
            {step === 'confirm' && <AlertTriangle className="w-5 h-5 text-warning-500" />}
            {step === 'success' && <Check className="w-5 h-5 text-success-500" />}
            <h2 className="text-lg font-semibold text-gray-900">
              {step === 'select' && '预约座位'}
              {step === 'confirm' && '确认订单'}
              {step === 'success' && '预订成功'}
            </h2>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {step === 'success' ? (
          <div className="p-6 text-center">
            <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-success-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">预订成功！</h3>
            <p className="text-gray-500 mb-6">
              您已成功预订座位 {seat.name}，请在预订开始时间前到店签到
            </p>
            <div className="space-y-3 p-4 bg-gray-50 rounded-xl mb-6 text-left">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">座位</span>
                <span className="font-medium text-gray-900">{seat.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">日期</span>
                <span className="font-medium text-gray-900">{selectedDate}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">时间</span>
                <span className="font-medium text-gray-900">
                  {String(localStartTime).padStart(2, '0')}:00 - {String(Math.floor(endTime)).padStart(2, '0')}:
                  {String((endTime % 1) * 60).padStart(2, '0') || '00'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">时长</span>
                <span className="font-medium text-gray-900">{localDuration} 小时</span>
              </div>
              <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                <span className="text-gray-500">支付金额</span>
                <span className="font-bold text-primary-600">{formatCurrency(totalPrice)}</span>
              </div>
            </div>
            <Button variant="primary" onClick={handleClose}>
              完成
            </Button>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            <Card className="bg-gray-50 border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      'w-16 h-16 rounded-xl flex flex-col items-center justify-center border-2',
                      seat.powerStatus === PowerStatus.ON
                        ? 'bg-success-100 border-success-300'
                        : 'bg-white border-gray-200'
                    )}
                  >
                    <span className="text-lg font-bold text-gray-900">{seat.name}</span>
                    <span className="text-xs text-gray-500">{formatCurrency(seat.pricePerHour)}/h</span>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">座位 {seat.name}</span>
                      <PowerStatusBadge status={seat.powerStatus} />
                    </div>
                    <div className="text-sm text-gray-500 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {seat.section?.name || '未分区'}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5" />
                        {seat.hasSocket ? '有充电口' : '无充电口'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {step === 'select' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      日期
                    </label>
                    <input
                      type="date"
                      value={selectedDate}
                      readOnly
                      className="input-base bg-gray-50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      开始时间
                    </label>
                    <select
                      value={localStartTime}
                      onChange={(e) => setLocalStartTime(Number(e.target.value))}
                      className="select-base"
                    >
                      {timeSlotOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-600 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    选择时长
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {durationOptions.map(option => (
                      <button
                        key={option.value}
                        onClick={() => setLocalDuration(option.value)}
                        className={cn(
                          'px-3 py-2 rounded-lg text-sm font-medium transition-all border-2',
                          localDuration === option.value
                            ? 'bg-primary-500 text-white border-primary-500'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-primary-300'
                        )}
                      >
                        <div>{option.label.split(' ')[0]}</div>
                        <div className="text-xs opacity-75">
                          {formatCurrency(seat.pricePerHour * option.value)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-medium text-gray-700">订单摘要</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">座位</span>
                  <span className="text-gray-900">{seat.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">时间</span>
                  <span className="text-gray-900">
                    {String(localStartTime).padStart(2, '0')}:00 - {String(Math.floor(endTime)).padStart(2, '0')}:
                    {String((endTime % 1) * 60).padStart(2, '0') || '00'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">时长</span>
                  <span className="text-gray-900">{localDuration} 小时</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">单价</span>
                  <span className="text-gray-900">{formatCurrency(seat.pricePerHour)}/小时</span>
                </div>
                <div className="pt-2 border-t border-gray-200 flex justify-between">
                  <span className="font-medium text-gray-900">合计</span>
                  <span className="text-lg font-bold text-primary-600">{formatCurrency(totalPrice)}</span>
                </div>
              </div>
            </div>

            {currentUser && (
              <div className="space-y-3">
                <h4 className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4" />
                  支付方式
                </h4>
                <div
                  className={cn(
                    'p-4 rounded-xl border-2 cursor-pointer transition-all',
                    canUseBalance && useBalance
                      ? 'border-success-300 bg-success-50'
                      : canUseBalance
                      ? 'border-gray-200 hover:border-primary-300'
                      : 'border-gray-200 opacity-50 cursor-not-allowed'
                  )}
                  onClick={() => canUseBalance && setUseBalance(!useBalance)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          'w-5 h-5 rounded-full border-2 flex items-center justify-center',
                          useBalance && canUseBalance
                            ? 'border-success-500 bg-success-500'
                            : 'border-gray-300'
                        )}
                      >
                        {useBalance && canUseBalance && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">余额支付</div>
                        <div className="text-xs text-gray-500">
                          当前余额: <span className={canUseBalance ? 'text-success-600' : 'text-danger-600'}>
                            {formatCurrency(userBalance)}
                          </span>
                        </div>
                      </div>
                    </div>
                    {!canUseBalance && (
                      <span className="text-xs text-danger-600 bg-danger-50 px-2 py-1 rounded-full">
                        余额不足
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <Button variant="secondary" onClick={handleClose} className="flex-1">
                取消
              </Button>
              <Button
                variant="primary"
                onClick={() => step === 'select' ? setStep('confirm') : handleConfirm()}
                disabled={!canUseBalance}
                className="flex-1"
              >
                {step === 'select' ? '下一步' : '确认预订'}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
