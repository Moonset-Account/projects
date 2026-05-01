'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { 
  PawPrint, 
  History, 
  ChevronLeft, 
  Menu, 
  X, 
  Calendar,
  Clock,
  Package as PackageIcon,
  FileText
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { MediaGrid } from '@/components/delivery/MediaGrid';
import { DeliveryStatus } from '@/components/delivery/DeliveryStatus';
import { ReviewForm } from '@/components/delivery/ReviewForm';
import { OrderHistory } from '@/components/delivery/OrderHistory';
import { Loading, ListSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { mockOrders, getOrderStatusLabel } from '@/lib/mockData';
import type { Order } from '@/lib/types';

export default function DeliveryPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showOrderList, setShowOrderList] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOrders(mockOrders);
      if (mockOrders.length > 0) {
        setSelectedOrder(mockOrders[0]);
      }
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setShowOrderList(false);
    }
  };

  const handleSubmitReview = async (rating: number, comment: string) => {
    setIsSubmittingReview(true);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    if (selectedOrder) {
      const updatedOrders = orders.map(o => {
        if (o.id === selectedOrder.id) {
          return {
            ...o,
            review: {
              id: `review-${Date.now()}`,
              rating,
              comment: comment || null,
              createdAt: new Date()
            }
          };
        }
        return o;
      });
      setOrders(updatedOrders);
      setSelectedOrder(updatedOrders.find(o => o.id === selectedOrder.id) || null);
    }
    
    setIsSubmittingReview(false);
  };

  const hasDelivery = selectedOrder?.delivery;

  return (
    <div className="min-h-screen bg-gradient-to-b from-memorial-50 to-white">
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-memorial-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Link href="/" className="flex items-center gap-2">
                <div className="w-10 h-10 bg-gradient-to-br from-memorial-500 to-memorial-600 rounded-xl flex items-center justify-center">
                  <PawPrint className="w-6 h-6 text-white" />
                </div>
                <div className="hidden sm:block">
                  <h1 className="font-serif font-bold text-lg text-memorial-800">思念之桥</h1>
                  <p className="text-xs text-memorial-500">宠物代祭扫预约平台</p>
                </div>
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-memorial-500 hover:text-memorial-700 transition-colors">
                预约服务
              </Link>
              <Link href="/delivery" className="text-memorial-600 hover:text-memorial-800 font-medium transition-colors flex items-center gap-1.5">
                <History className="w-4 h-4" />
                交付记录
              </Link>
            </div>

            <button
              className="md:hidden p-2 hover:bg-memorial-100 rounded-lg"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-memorial-600" />
              ) : (
                <Menu className="w-6 h-6 text-memorial-600" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-memorial-100 bg-white">
            <div className="px-4 py-3 space-y-2">
              <Link href="/" className="block py-2 text-memorial-500">
                预约服务
              </Link>
              <Link href="/delivery" className="block py-2 text-memorial-600 font-medium flex items-center gap-1.5">
                <History className="w-4 h-4" />
                交付记录
              </Link>
            </div>
          </div>
        )}
      </nav>

      <header className="bg-gradient-to-r from-memorial-100/50 to-rose-soft/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="lg:hidden flex items-center gap-3 mb-4">
            {!showOrderList && (
              <button
                onClick={() => setShowOrderList(true)}
                className="p-2 -ml-2 hover:bg-memorial-100 rounded-lg"
              >
                <ChevronLeft className="w-5 h-5 text-memorial-600" />
              </button>
            )}
            <h2 className="text-xl font-semibold text-memorial-900">
              {showOrderList ? '交付记录' : '订单详情'}
            </h2>
          </div>
          
          <div className="hidden lg:block">
            <h2 className="text-2xl font-serif font-bold text-memorial-900 mb-2">交付记录</h2>
            <p className="text-memorial-600">查看您的祭扫服务交付内容和评价</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          <div className={`lg:col-span-4 ${showOrderList ? 'block' : 'hidden lg:block'}`}>
            <div className="sticky top-24">
              <h3 className="text-sm font-medium text-memorial-700 mb-4 flex items-center gap-2">
                <History className="w-4 h-4" />
                历史订单 ({orders.length})
              </h3>

              <Suspense fallback={<ListSkeleton count={2} />}>
                {isLoading ? (
                  <ListSkeleton count={2} />
                ) : orders.length > 0 ? (
                  <OrderHistory
                    orders={orders}
                    selectedOrderId={selectedOrder?.id || null}
                    onSelectOrder={handleSelectOrder}
                  />
                ) : (
                  <EmptyState
                    icon="package"
                    title="暂无订单"
                    description="您还没有任何祭扫订单"
                    action={
                      <Link href="/" className="memorial-button px-6 py-2 inline-block">
                        立即预约
                      </Link>
                    }
                  />
                )}
              </Suspense>
            </div>
          </div>

          <div className={`lg:col-span-8 ${!showOrderList ? 'block' : 'hidden lg:block'}`}>
            {selectedOrder ? (
              <div className="space-y-6">
                <div className="memorial-card p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-memorial-900 mb-2">
                        订单详情
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-memorial-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          {format(selectedOrder.scheduledDate, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {selectedOrder.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <PackageIcon className="w-4 h-4" />
                          {selectedOrder.package.name}
                        </span>
                      </div>
                    </div>
                    <span className={`
                      inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
                      ${selectedOrder.status === 'COMPLETED' || selectedOrder.status === 'DELIVERED'
                        ? 'bg-green-100 text-green-700'
                        : selectedOrder.status === 'CANCELLED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                      }
                    `}>
                      {getOrderStatusLabel(selectedOrder.status)}
                    </span>
                  </div>

                  {selectedOrder.message && (
                    <div className="mt-4 pt-4 border-t border-memorial-100">
                      <p className="text-sm text-memorial-600 mb-1 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" />
                        您的寄语：
                      </p>
                      <p className="text-memorial-700 italic">"{selectedOrder.message}"</p>
                    </div>
                  )}
                </div>

                {hasDelivery && selectedOrder.delivery && (
                  <>
                    <DeliveryStatus
                      status={selectedOrder.delivery.status}
                      deliveredAt={selectedOrder.delivery.deliveredAt}
                    />

                    {selectedOrder.delivery.description && (
                      <div className="memorial-card p-6">
                        <h3 className="text-lg font-semibold text-memorial-900 mb-4">服务描述</h3>
                        <p className="text-memorial-700 leading-relaxed">
                          {selectedOrder.delivery.description}
                        </p>
                      </div>
                    )}

                    <div className="memorial-card p-6">
                      <h3 className="text-lg font-semibold text-memorial-900 mb-4">现场媒体</h3>
                      <Suspense fallback={<Loading />}>
                        <MediaGrid 
                          mediaItems={selectedOrder.delivery.mediaItems} 
                          isLoading={isLoading}
                        />
                      </Suspense>
                    </div>

                    {selectedOrder.status === 'DELIVERED' || selectedOrder.status === 'COMPLETED' ? (
                      <ReviewForm
                        onSubmit={handleSubmitReview}
                        isSubmitting={isSubmittingReview}
                        existingRating={selectedOrder.review?.rating}
                        existingComment={selectedOrder.review?.comment || undefined}
                        isEditable={!selectedOrder.review}
                      />
                    ) : null}
                  </>
                )}

                {!hasDelivery && selectedOrder.status !== 'COMPLETED' && selectedOrder.status !== 'CANCELLED' && (
                  <div className="memorial-card p-6 text-center">
                    <div className="w-16 h-16 bg-memorial-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Clock className="w-8 h-8 text-memorial-400 animate-pulse" />
                    </div>
                    <h4 className="font-medium text-memorial-800 mb-2">服务进行中</h4>
                    <p className="text-sm text-memorial-500">
                      您的祭扫服务尚未执行，请等待服务完成后查看交付内容
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="lg:hidden h-full flex items-center justify-center py-20">
                <EmptyState
                  icon="package"
                  title="选择订单"
                  description="请从左侧选择一个订单查看详情"
                />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-memorial-900 text-memorial-100 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-memorial-700 rounded-xl flex items-center justify-center">
                  <PawPrint className="w-6 h-6 text-memorial-200" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg">思念之桥</h3>
                  <p className="text-xs text-memorial-400">宠物代祭扫预约平台</p>
                </div>
              </div>
              <p className="text-sm text-memorial-400 leading-relaxed">
                用心传递每一份思念，让爱与回忆永恒。我们致力于为宠物主人提供专业、
                温馨的远程代祭扫服务。
              </p>
            </div>
            <div>
              <h4 className="font-medium text-memorial-200 mb-4">服务说明</h4>
              <ul className="space-y-2 text-sm text-memorial-400">
                <li>• 所有服务均有专业团队执行</li>
                <li>• 提供现场照片和视频记录</li>
                <li>• 支持纪念日提醒服务</li>
                <li>• 7x24小时客服支持</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-memorial-200 mb-4">联系我们</h4>
              <ul className="space-y-2 text-sm text-memorial-400">
                <li>📞 客服热线：400-888-8888</li>
                <li>📧 邮箱：service@memorial.com</li>
                <li>📍 地址：思念路88号</li>
                <li>⏰ 服务时间：每日 9:00-18:00</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-memorial-800 mt-8 pt-8 text-center text-sm text-memorial-500">
            <p>© 2024 思念之桥 宠物纪念服务平台 | 让爱永恒</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
