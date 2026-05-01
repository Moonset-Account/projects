'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { formatDate, formatCurrency } from '@/lib/utils';
import {
  mockSeats,
  mockSections,
  mockBookings,
  mockUsers,
  getMockSeatWithBooking,
  getActiveBookings,
} from '@/lib/mockData';
import type { Seat, Booking, User } from '@/types';
import { BookingStatus, PowerStatus } from '@prisma/client';
import { useAuth } from '@/contexts/AuthContext';
import { SeatMap } from '@/components/booking/SeatMap';
import { BookingFilters } from '@/components/booking/BookingFilters';
import { ActiveBookingsList } from '@/components/booking/CountdownTimer';
import { BookingModal } from '@/components/booking/BookingModal';
import { Loading } from '@/components/ui/Loading';
import { EmptySeats, EmptyBookings } from '@/components/ui/Empty';
import { Error, NetworkError } from '@/components/ui/Error';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatsCard } from '@/components/ui/Card';
import {
  LayoutDashboard,
  Clock,
  Zap,
  Users,
  DollarSign,
  MapPin,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';

export default function BookingPage() {
  const searchParams = useSearchParams();
  const { user, userRole, isManager } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const selectedSection = searchParams.get('section') || undefined;
  const selectedDate = searchParams.get('date') || formatDate(new Date());
  const startTime = Number(searchParams.get('startTime')) || 9;
  const duration = Number(searchParams.get('duration')) || 3;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      setSeats(mockSeats);
      setBookings(mockBookings);
    } catch (err) {
      setError('加载数据失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSeatSelect = (seat: Seat | null) => {
    setSelectedSeat(seat);
    if (seat) {
      setShowBookingModal(true);
    }
  };

  const handleBookingConfirm = async (bookingData: {
    seatId: string;
    date: string;
    startTime: number;
    duration: number;
    useBalance: boolean;
  }) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log('Booking confirmed:', bookingData);
    fetchData();
  };

  const handleExtend = async (bookingId: string) => {
    console.log('Extend booking:', bookingId);
  };

  const handleEndEarly = async (bookingId: string) => {
    console.log('End booking early:', bookingId);
    const updatedBookings = bookings.map(b =>
      b.id === bookingId ? { ...b, status: BookingStatus.COMPLETED, checkOutTime: new Date() } : b
    );
    setBookings(updatedBookings);

    const updatedSeats = seats.map(s => {
      const booking = updatedBookings.find(b => b.seatId === s.id && b.status === BookingStatus.ACTIVE);
      return {
        ...s,
        powerStatus: booking ? PowerStatus.ON : PowerStatus.OFF,
      };
    });
    setSeats(updatedSeats);
  };

  const handleTogglePower = async (bookingId: string, powerOn: boolean) => {
    console.log('Toggle power:', bookingId, powerOn);
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const updatedSeats = seats.map(s =>
      s.id === booking.seatId
        ? { ...s, powerStatus: powerOn ? PowerStatus.ON : PowerStatus.OFF }
        : s
    );
    setSeats(updatedSeats);
  };

  const handleCancel = async (bookingId: string) => {
    console.log('Cancel booking:', bookingId);
    const updatedBookings = bookings.map(b =>
      b.id === bookingId ? { ...b, status: BookingStatus.CANCELLED } : b
    );
    setBookings(updatedBookings);
  };

  const activeBookings = bookings.filter(
    b => b.status === BookingStatus.ACTIVE || b.status === BookingStatus.PENDING
  );

  const availableSeats = seats.filter(
    s => !activeBookings.find(b => b.seatId === s.id && b.status === BookingStatus.ACTIVE)
  );

  const powerOnSeats = seats.filter(s => s.powerStatus === PowerStatus.ON);

  const todayRevenue = bookings
    .filter(b => {
      const bookingDate = new Date(b.createdAt).toDateString();
      return bookingDate === new Date().toDateString();
    })
    .reduce((sum, b) => sum + b.paidAmount, 0);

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
        <NetworkError onRetry={fetchData} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-1">座位预约</h1>
          <p className="text-gray-500">选择座位，预约时间，开始您的高效学习之旅</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatsCard
            title="可用座位"
            value={availableSeats.length}
            icon={<MapPin className="w-5 h-5 text-primary-600" />}
            description={`共 ${seats.length} 个座位`}
          />
          <StatsCard
            title="使用中"
            value={activeBookings.filter(b => b.status === BookingStatus.ACTIVE).length}
            icon={<Users className="w-5 h-5 text-success-600" />}
            description={`${powerOnSeats.length} 个通电`}
          />
          <StatsCard
            title="今日预约"
            value={bookings.filter(b => {
              const d = new Date(b.createdAt);
              return d.toDateString() === new Date().toDateString();
            }).length}
            icon={<Clock className="w-5 h-5 text-warning-600" />}
          />
          <StatsCard
            title="今日收入"
            value={formatCurrency(todayRevenue)}
            icon={<DollarSign className="w-5 h-5 text-success-600" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <BookingFilters sections={mockSections} />

            {seats.length === 0 ? (
              <EmptySeats />
            ) : (
              <SeatMap
                seats={seats}
                sections={mockSections}
                activeBookings={activeBookings}
                selectedSectionId={selectedSection}
                selectedSeatId={selectedSeat?.id}
                onSeatSelect={handleSeatSelect}
              />
            )}
          </div>

          <div className="space-y-6">
            <ActiveBookingsList
              bookings={bookings}
              onExtend={isManager ? handleExtend : undefined}
              onEndEarly={isManager ? handleEndEarly : undefined}
              onTogglePower={isManager ? handleTogglePower : undefined}
              onCancel={handleCancel}
            />

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-900">快捷操作</h3>
                  <Button variant="ghost" size="sm" onClick={fetchData}>
                    <RefreshCw className="w-4 h-4 mr-1" />
                    刷新
                  </Button>
                </div>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <Clock className="w-4 h-4 mr-2" />
                    查看我的预约
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <DollarSign className="w-4 h-4 mr-2" />
                    余额充值
                  </Button>
                  {isManager && (
                    <>
                      <Button variant="outline" className="w-full justify-start">
                        <Zap className="w-4 h-4 mr-2" />
                        电源管理
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        异常处理
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary-50 border-primary-100">
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-primary-900 mb-2">使用提示</h3>
                <ul className="space-y-1.5 text-xs text-primary-700">
                  <li className="flex items-start gap-1.5">
                    <span className="text-primary-500 mt-0.5">•</span>
                    点击座位可查看详情并预约
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-primary-500 mt-0.5">•</span>
                    绿色闪烁表示座位正在使用中
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-primary-500 mt-0.5">•</span>
                    闪电图标表示电源已接通
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-primary-500 mt-0.5">•</span>
                    请在预约开始后30分钟内签到
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <BookingModal
        isOpen={showBookingModal}
        onClose={() => {
          setShowBookingModal(false);
          setSelectedSeat(null);
        }}
        seat={selectedSeat}
        currentUser={user}
        selectedDate={selectedDate}
        startTime={startTime}
        duration={duration}
        onConfirm={handleBookingConfirm}
      />
    </div>
  );
}
