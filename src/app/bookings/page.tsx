import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { 
  bookingStatusLabels, 
  bookingStatusColors,
  roomStatusLabels,
  roomStatusColors,
  roomTypeLabels,
} from '@/lib/types';
import { format, differenceInDays, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isBefore, isAfter } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { 
  CalendarDays, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  PawPrint,
  Clock,
  AlertCircle,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getBookingsData() {
  const [rooms, bookings] = await Promise.all([
    prisma.room.findMany({
      orderBy: { number: 'asc' },
    }),
    prisma.booking.findMany({
      include: {
        pet: true,
        room: true,
        owner: true,
      },
      orderBy: { checkInDate: 'desc' },
    }),
  ]);

  return { rooms, bookings };
}

export default async function BookingsPage() {
  const { rooms, bookings } = await getBookingsData();

  // 计算房态统计
  const roomStats = {
    total: rooms.length,
    available: rooms.filter(r => r.status === 'AVAILABLE').length,
    occupied: rooms.filter(r => r.status === 'OCCUPIED').length,
    reserved: rooms.filter(r => r.status === 'RESERVED').length,
    maintenance: rooms.filter(r => r.status === 'MAINTENANCE').length,
  };

  // 获取当前在住的预订
  const activeBookings = bookings.filter(b => 
    b.status === 'CHECKED_IN' || b.status === 'CONFIRMED'
  );

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* 导航栏 */}
      <nav className="bg-white border-b border-neutral-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-pink-500 rounded-lg flex items-center justify-center">
                <PawPrint className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-gray-800">
                萌宠托管
              </span>
            </Link>
            
            <div className="flex items-center gap-4">
              <Link 
                href="/" 
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                仪表盘
              </Link>
              <Link 
                href="/bookings" 
                className="text-pink-600 font-medium text-sm bg-pink-50 px-3 py-1.5 rounded-lg"
              >
                预订排期
              </Link>
              <Link 
                href="/checklists" 
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                每日巡检
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* 页面标题 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              预订排期管理
            </h1>
            <p className="text-gray-500 mt-1">
              管理宠物入住登记与房间排期
            </p>
          </div>
          <Link
            href="/bookings/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-pink-500 text-white text-sm font-medium rounded-lg hover:bg-pink-600 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            新建预订
          </Link>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
            <p className="text-gray-500 text-xs mb-1">总房间</p>
            <p className="text-2xl font-bold text-gray-900">{roomStats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-green-200">
            <p className="text-green-600 text-xs mb-1">可预订</p>
            <p className="text-2xl font-bold text-green-700">{roomStats.available}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-pink-200">
            <p className="text-pink-600 text-xs mb-1">已入住</p>
            <p className="text-2xl font-bold text-pink-700">{roomStats.occupied}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-200">
            <p className="text-orange-600 text-xs mb-1">已预订</p>
            <p className="text-2xl font-bold text-orange-700">{roomStats.reserved}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
            <p className="text-gray-500 text-xs mb-1">维护中</p>
            <p className="text-2xl font-bold text-gray-700">{roomStats.maintenance}</p>
          </div>
        </div>

        {/* 房态概览 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">
              房态概览
            </h2>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {rooms.map((room) => (
                <div 
                  key={room.id}
                  className={`p-4 rounded-lg border-2 ${
                    roomStatusColors[room.status as keyof typeof roomStatusColors]
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-lg">{room.number}</span>
                  </div>
                  <p className="text-sm font-medium">{roomTypeLabels[room.type as keyof typeof roomTypeLabels]}</p>
                  <p className="text-xs mt-1 opacity-80">
                    {roomStatusLabels[room.status as keyof typeof roomStatusLabels]}
                  </p>
                  <p className="text-sm font-semibold mt-2">¥{room.pricePerDay}/天</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 当前预订列表 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">
              当前预订
            </h2>
          </div>

          {activeBookings.length === 0 ? (
            <div className="p-12 text-center">
              <CalendarDays className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">
                暂无当前预订
              </h3>
              <p className="text-gray-500 text-sm mb-6">
                点击右上角"新建预订"来创建第一个预订
              </p>
              <Link
                href="/bookings/new"
                className="inline-flex items-center gap-2 px-4 py-2 bg-pink-500 text-white text-sm font-medium rounded-lg hover:bg-pink-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                新建预订
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {activeBookings.map((booking) => {
                const daysRemaining = differenceInDays(booking.checkOutDate, new Date());
                const isTodayCheckOut = daysRemaining <= 0;
                
                return (
                  <div key={booking.id} className="p-5 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        {booking.pet.avatar ? (
                          <img 
                            src={booking.pet.avatar} 
                            alt={booking.pet.name}
                            className="w-14 h-14 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-14 h-14 bg-pink-100 rounded-full flex items-center justify-center">
                            <PawPrint className="w-7 h-7 text-pink-500" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-gray-900 text-base">
                              {booking.pet.name}
                            </h3>
                            <span className={`px-2 py-0.5 text-xs rounded-full border ${
                              bookingStatusColors[booking.status as keyof typeof bookingStatusColors]
                            }`}>
                              {bookingStatusLabels[booking.status as keyof typeof bookingStatusLabels]}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500">
                            {booking.owner.name} · {booking.room.name}
                          </p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {format(booking.checkInDate, 'MM/dd')} - {format(booking.checkOutDate, 'MM/dd')}
                            </span>
                            <span>共 {differenceInDays(booking.checkOutDate, booking.checkInDate)} 天</span>
                            <span>¥{booking.totalPrice}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        {isTodayCheckOut ? (
                          <div className="flex items-center gap-1 text-orange-600">
                            <AlertCircle className="w-4 h-4" />
                            <span className="text-sm font-medium">今日退房</span>
                          </div>
                        ) : (
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              剩余 {daysRemaining} 天
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
