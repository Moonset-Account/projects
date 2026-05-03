import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { 
  healthStatusLabels, 
  healthStatusColors,
  bowelStatusLabels,
  bowelStatusColors,
  transmissionStatusLabels,
} from '@/lib/types';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { 
  ClipboardList, 
  PawPrint,
  CheckCircle,
  AlertTriangle,
  Image,
  Send,
  Clock,
  Utensils,
  Activity,
  Camera,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

async function getChecklistsData() {
  const today = new Date();
  const todayStart = new Date(today.setHours(0, 0, 0, 0));
  const todayEnd = new Date(today.setHours(23, 59, 59, 999));

  const [activeBookings, todayChecklists, photos, transmissions] = await Promise.all([
    prisma.booking.findMany({
      where: {
        status: 'CHECKED_IN',
      },
      include: {
        pet: true,
        room: true,
        owner: true,
      },
      orderBy: { checkInDate: 'asc' },
    }),
    prisma.dailyChecklist.findMany({
      where: {
        date: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
      include: {
        pet: true,
        booking: {
          include: {
            room: true,
          },
        },
        staff: true,
        photos: true,
      },
      orderBy: { date: 'desc' },
    }),
    prisma.photo.findMany({
      include: {
        checklist: {
          include: {
            pet: true,
          },
        },
      },
      orderBy: { takenAt: 'desc' },
      take: 20,
    }),
    prisma.transmission.findMany({
      include: {
        sender: true,
        recipient: true,
        checklist: {
          include: {
            pet: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  return { activeBookings, todayChecklists, photos, transmissions };
}

export default async function ChecklistsPage() {
  const { activeBookings, todayChecklists, photos, transmissions } = await getChecklistsData();

  // 计算今日巡检统计
  const checklistStats = {
    total: activeBookings.length,
    completed: todayChecklists.filter(c => c.completedAt !== null).length,
    pending: activeBookings.length - todayChecklists.filter(c => c.completedAt !== null).length,
    hasAbnormality: todayChecklists.filter(c => c.hasAbnormality).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 导航栏 */}
      <nav className="bg-white border-b border-gray-200 shadow-sm">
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
                className="text-gray-600 hover:text-gray-900 text-sm font-medium"
              >
                预订排期
              </Link>
              <Link 
                href="/checklists" 
                className="text-green-600 font-medium text-sm bg-green-50 px-3 py-1.5 rounded-lg"
              >
                每日巡检
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* 页面标题 */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            每日喂养巡检
          </h1>
          <p className="text-gray-500 mt-1">
            {format(new Date(), 'yyyy年MM月dd日 EEEE', { locale: zhCN })} · 记录喂养、排便和健康状态
          </p>
        </div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
            <p className="text-gray-500 text-xs mb-1">今日待巡检</p>
            <p className="text-2xl font-bold text-gray-900">{checklistStats.total}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-green-200">
            <p className="text-green-600 text-xs mb-1">已完成</p>
            <p className="text-2xl font-bold text-green-700">{checklistStats.completed}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-200">
            <p className="text-orange-600 text-xs mb-1">待完成</p>
            <p className="text-2xl font-bold text-orange-700">{checklistStats.pending}</p>
          </div>
          <div className={`rounded-xl p-4 shadow-sm border ${
            checklistStats.hasAbnormality > 0 ? 'border-red-200 bg-red-50' : 'border-gray-200 bg-white'
          }`}>
            <p className={`text-xs mb-1 ${
              checklistStats.hasAbnormality > 0 ? 'text-red-600' : 'text-gray-500'
            }`}>异常提醒</p>
            <p className={`text-2xl font-bold ${
              checklistStats.hasAbnormality > 0 ? 'text-red-700' : 'text-gray-700'
            }`}>{checklistStats.hasAbnormality}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 在住宠物巡检列表 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 今日巡检列表 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-green-600" />
                  今日巡检任务
                </h2>
              </div>

              {activeBookings.length === 0 ? (
                <div className="p-12 text-center">
                  <PawPrint className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-700 mb-2">
                    暂无在住宠物
                  </h3>
                  <p className="text-gray-500 text-sm">
                    当前没有需要巡检的宠物
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {activeBookings.map((booking) => {
                    const existingChecklist = todayChecklists.find(
                      c => c.bookingId === booking.id
                    );
                    const isCompleted = existingChecklist?.completedAt !== null;
                    const hasAbnormality = existingChecklist?.hasAbnormality;

                    return (
                      <div key={booking.id} className="p-5 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            {booking.pet.avatar ? (
                              <img 
                                src={booking.pet.avatar} 
                                alt={booking.pet.name}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                                <PawPrint className="w-6 h-6 text-pink-500" />
                              </div>
                            )}
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold text-gray-900">
                                  {booking.pet.name}
                                </h3>
                                {isCompleted && (
                                  <span className="flex items-center gap-1 text-xs text-green-600">
                                    <CheckCircle className="w-4 h-4" />
                                    已完成
                                  </span>
                                )}
                                {hasAbnormality && (
                                  <span className="flex items-center gap-1 text-xs text-red-600">
                                    <AlertTriangle className="w-4 h-4" />
                                    有异常
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-500">
                                {booking.room.name} · {booking.owner.name}
                              </p>
                              
                              {existingChecklist && (
                                <div className="flex items-center gap-4 mt-2">
                                  {/* 喂养进度 */}
                                  <div className="flex items-center gap-1 text-xs text-gray-500">
                                    <Utensils className="w-3 h-3" />
                                    <span>
                                      {[
                                        existingChecklist.morningFed,
                                        existingChecklist.noonFed,
                                        existingChecklist.eveningFed,
                                      ].filter(Boolean).length}/3 次喂食
                                    </span>
                                  </div>
                                  {/* 健康状态 */}
                                  {existingChecklist.healthStatus !== 'NORMAL' && (
                                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                                      healthStatusColors[existingChecklist.healthStatus as keyof typeof healthStatusColors]
                                    }`}>
                                      {healthStatusLabels[existingChecklist.healthStatus as keyof typeof healthStatusLabels]}
                                    </span>
                                  )}
                                  {/* 照片数量 */}
                                  {existingChecklist.photos.length > 0 && (
                                    <div className="flex items-center gap-1 text-xs text-gray-500">
                                      <Image className="w-3 h-3" />
                                      <span>{existingChecklist.photos.length} 张照片</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <Link
                              href={`/checklists/${booking.id}`}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                                isCompleted 
                                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200' 
                                  : 'bg-green-500 text-white hover:bg-green-600'
                              }`}
                            >
                              {isCompleted ? '查看详情' : '开始巡检'}
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 照片墙 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-pink-600" />
                  照片墙
                </h2>
              </div>

              {photos.length === 0 ? (
                <div className="p-8 text-center">
                  <Image className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">暂无照片</p>
                </div>
              ) : (
                <div className="p-4 grid grid-cols-4 md:grid-cols-6 gap-2">
                  {photos.map((photo) => (
                    <div key={photo.id} className="relative aspect-square rounded-lg overflow-hidden group">
                      <img 
                        src={photo.url} 
                        alt={photo.caption || '照片'}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-200"
                      />
                      {photo.caption && (
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                          <p className="text-white text-xs truncate">
                            {photo.checklist?.pet?.name} · {photo.caption}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 右侧边栏 */}
          <div className="space-y-6">
            {/* 回传记录 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="p-5 border-b border-gray-100">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Send className="w-5 h-5 text-blue-600" />
                  回传记录
                </h2>
              </div>

              {transmissions.length === 0 ? (
                <div className="p-8 text-center">
                  <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">暂无回传记录</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                  {transmissions.map((t) => (
                    <div key={t.id} className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {t.checklist?.pet?.name || '未知宠物'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {t.sender.name} → {t.recipient.name}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${
                          t.status === 'ACKNOWLEDGED' 
                            ? 'bg-green-100 text-green-700' 
                            : t.status === 'VIEWED' 
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {transmissionStatusLabels[t.status as keyof typeof transmissionStatusLabels]}
                        </span>
                      </div>
                      {t.content && (
                        <p className="text-sm text-gray-600 line-clamp-2">
                          {t.content}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        {format(t.createdAt, 'MM-dd HH:mm')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 快速统计 */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                今日概览
              </h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">在住宠物</span>
                  <span className="text-lg font-bold text-gray-900">{activeBookings.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">已完成巡检</span>
                  <span className="text-lg font-bold text-green-600">{checklistStats.completed}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">待处理异常</span>
                  <span className={`text-lg font-bold ${
                    checklistStats.hasAbnormality > 0 ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    {checklistStats.hasAbnormality}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">今日照片</span>
                  <span className="text-lg font-bold text-gray-900">{photos.length}</span>
                </div>
              </div>

              {/* 进度条 */}
              <div className="mt-6">
                <div className="flex justify-between text-xs text-gray-500 mb-2">
                  <span>巡检完成率</span>
                  <span>{checklistStats.total > 0 ? Math.round((checklistStats.completed / checklistStats.total) * 100) : 0}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ 
                      width: `${checklistStats.total > 0 ? (checklistStats.completed / checklistStats.total) * 100 : 0}%` 
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
