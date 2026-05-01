'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Calendar, Clock, Package as PackageIcon, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { Package } from '@/lib/types';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderNumber: string;
  scheduledDate: Date;
  timeSlot: string;
  pkg: Package;
}

export function SuccessModal({
  isOpen,
  onClose,
  orderNumber,
  scheduledDate,
  timeSlot,
  pkg,
}: SuccessModalProps) {
  const router = useRouter();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => setIsVisible(true), 50);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        style={{ opacity: isVisible ? 1 : 0 }}
        onClick={onClose}
      />
      
      <div 
        className={`
          relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden
          transition-all duration-300 transform
          ${isVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4'}
        `}
      >
        <div className="bg-gradient-to-r from-memorial-500 to-memorial-600 p-8 text-center">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
            <CheckCircle2 className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">预约成功</h2>
          <p className="text-white/80 text-sm">我们会用心为您的爱宠服务</p>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-memorial-50 rounded-xl p-4 text-center">
            <p className="text-sm text-memorial-500">订单编号</p>
            <p className="text-xl font-mono font-bold text-memorial-700">{orderNumber}</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <PackageIcon className="w-5 h-5 text-memorial-400" />
              <span className="text-memorial-600">套餐：</span>
              <span className="font-medium text-memorial-800">{pkg.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-memorial-400" />
              <span className="text-memorial-600">日期：</span>
              <span className="font-medium text-memorial-800">
                {format(scheduledDate, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-memorial-400" />
              <span className="text-memorial-600">时段：</span>
              <span className="font-medium text-memorial-800">{timeSlot}</span>
            </div>
          </div>

          <div className="text-center text-sm text-memorial-500 pt-4 border-t border-memorial-100">
            <p>📧 确认邮件已发送至您的邮箱</p>
            <p className="mt-1">📱 服务当天我们会再次短信提醒您</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={onClose}
              className="flex-1 memorial-button-outline py-3 font-medium"
            >
              继续浏览
            </button>
            <button
              onClick={() => router.push('/delivery')}
              className="flex-1 memorial-button py-3 font-medium flex items-center justify-center gap-2"
            >
              查看历史
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
