'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { PawPrint, Heart, History, Menu, X } from 'lucide-react';
import { PackageCard } from '@/components/booking/PackageCard';
import { DatePicker } from '@/components/booking/DatePicker';
import { MemorialReminder } from '@/components/booking/MemorialReminder';
import { OrderSummary } from '@/components/booking/OrderSummary';
import { SuccessModal } from '@/components/booking/SuccessModal';
import { Loading, CardSkeleton } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { mockPackages, mockPet, mockMemorials, mockTimeSlots } from '@/lib/mockData';
import type { Package } from '@/lib/types';

export default function BookingPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async () => {
    if (!selectedPackage || !selectedDate || !selectedTimeSlot) return;
    
    setIsSubmitting(true);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const newOrderNumber = `PM${Date.now().toString().slice(-8)}`;
    setOrderNumber(newOrderNumber);
    
    setIsSubmitting(false);
    setShowSuccess(true);
  };

  const handleReset = () => {
    setSelectedPackage(null);
    setSelectedDate(null);
    setSelectedTimeSlot(null);
    setMessage('');
  };

  const handleDateSelectFromMemorial = (date: Date) => {
    setSelectedDate(date);
  };

  const hasSelection = selectedPackage && selectedDate && selectedTimeSlot;

  return (
    <div className="min-h-screen bg-gradient-to-b from-memorial-50 to-white">
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-memorial-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-memorial-500 to-memorial-600 rounded-xl flex items-center justify-center">
                <PawPrint className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-serif font-bold text-lg text-memorial-800">思念之桥</h1>
                <p className="text-xs text-memorial-500">宠物代祭扫预约平台</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-memorial-600 hover:text-memorial-800 font-medium transition-colors">
                预约服务
              </Link>
              <Link href="/delivery" className="text-memorial-500 hover:text-memorial-700 transition-colors flex items-center gap-1.5">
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
              <Link href="/" className="block py-2 text-memorial-600 font-medium">
                预约服务
              </Link>
              <Link href="/delivery" className="block py-2 text-memorial-500 flex items-center gap-1.5">
                <History className="w-4 h-4" />
                交付记录
              </Link>
            </div>
          </div>
        )}
      </nav>

      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-memorial-100/50 to-rose-soft/30" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 relative">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/60 backdrop-blur rounded-full text-sm text-memorial-600 mb-6">
              <Heart className="w-4 h-4 text-rose-deep" />
              让思念跨越距离
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-memorial-900 mb-4">
              远程代祭扫服务
            </h2>
            <p className="text-memorial-600 text-lg leading-relaxed">
              即使无法亲临现场，我们也能帮您传递思念。专业团队用心服务，
              为您的爱宠提供庄重温馨的祭扫仪式。
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section>
              <h3 className="text-xl font-semibold text-memorial-900 mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-memorial-100 rounded-lg flex items-center justify-center text-sm font-bold text-memorial-600">
                  1
                </span>
                选择祭扫套餐
              </h3>

              <Suspense fallback={<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4"><CardSkeleton /><CardSkeleton /><CardSkeleton /></div>}>
                {isLoading ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <CardSkeleton />
                    <CardSkeleton />
                    <CardSkeleton />
                  </div>
                ) : mockPackages.length > 0 ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mockPackages.map((pkg) => (
                      <PackageCard
                        key={pkg.id}
                        pkg={pkg}
                        isSelected={selectedPackage?.id === pkg.id}
                        onSelect={setSelectedPackage}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon="package"
                    title="暂无可用套餐"
                    description="请稍后再来查看"
                  />
                )}
              </Suspense>
            </section>

            <section>
              <h3 className="text-xl font-semibold text-memorial-900 mb-6 flex items-center gap-2">
                <span className="w-8 h-8 bg-memorial-100 rounded-lg flex items-center justify-center text-sm font-bold text-memorial-600">
                  2
                </span>
                选择日期和时间
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                <DatePicker
                  selectedDate={selectedDate}
                  onDateSelect={setSelectedDate}
                  timeSlots={mockTimeSlots}
                  selectedTimeSlot={selectedTimeSlot}
                  onTimeSlotSelect={setSelectedTimeSlot}
                />

                <MemorialReminder
                  memorials={mockMemorials}
                  onSelectDate={handleDateSelectFromMemorial}
                />
              </div>
            </section>

            {hasSelection && (
              <section className="lg:hidden">
                <OrderSummary
                  selectedPackage={selectedPackage}
                  selectedDate={selectedDate}
                  selectedTimeSlot={selectedTimeSlot}
                  pet={mockPet}
                  message={message}
                  onMessageChange={setMessage}
                  onSubmit={handleSubmit}
                  isSubmitting={isSubmitting}
                  onBack={handleReset}
                />
              </section>
            )}
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-24">
              {hasSelection ? (
                <OrderSummary
                  selectedPackage={selectedPackage}
                  selectedDate={selectedDate}
                  selectedTimeSlot={selectedTimeSlot}
                  pet={mockPet}
                  message={message}
                  onMessageChange={setMessage}
                  onSubmit={handleSubmit}
                  isSubmitting={isSubmitting}
                  onBack={handleReset}
                />
              ) : (
                <div className="memorial-card p-6 text-center">
                  <div className="w-16 h-16 bg-memorial-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <PawPrint className="w-8 h-8 text-memorial-400" />
                  </div>
                  <h4 className="font-medium text-memorial-800 mb-2">完成选择后确认订单</h4>
                  <p className="text-sm text-memorial-500">
                    请先选择套餐、日期和时段
                  </p>
                  <div className="mt-4 space-y-2">
                    <div className={`flex items-center gap-2 text-sm ${selectedPackage ? 'text-green-600' : 'text-memorial-400'}`}>
                      {selectedPackage ? '✓' : '○'} 选择套餐
                    </div>
                    <div className={`flex items-center gap-2 text-sm ${selectedDate ? 'text-green-600' : 'text-memorial-400'}`}>
                      {selectedDate ? '✓' : '○'} 选择日期
                    </div>
                    <div className={`flex items-center gap-2 text-sm ${selectedTimeSlot ? 'text-green-600' : 'text-memorial-400'}`}>
                      {selectedTimeSlot ? '✓' : '○'} 选择时段
                    </div>
                  </div>
                </div>
              )}
            </div>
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

      <SuccessModal
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          handleReset();
        }}
        orderNumber={orderNumber}
        scheduledDate={selectedDate!}
        timeSlot={selectedTimeSlot!}
        pkg={selectedPackage!}
      />
    </div>
  );
}
