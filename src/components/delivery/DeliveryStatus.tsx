'use client';

import { CheckCircle2, Clock, Upload, Package, Truck, Star } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { DeliveryStatus as DeliveryStatusType } from '@/lib/types';

interface DeliveryStatusProps {
  status: DeliveryStatusType;
  deliveredAt?: Date | null;
}

const steps = [
  { 
    id: 'PENDING', 
    label: '待交付', 
    icon: Package,
    description: '祭扫服务已预约，等待执行'
  },
  { 
    id: 'UPLOADING', 
    label: '上传中', 
    icon: Upload,
    description: '服务已完成，正在上传媒体内容'
  },
  { 
    id: 'DELIVERED', 
    label: '已交付', 
    icon: Truck,
    description: '所有内容已交付，请查看'
  },
];

const statusLabelMap: Record<DeliveryStatusType, string> = {
  PENDING: '待交付',
  UPLOADING: '上传中',
  DELIVERED: '已交付'
};

export function DeliveryStatus({ status, deliveredAt }: DeliveryStatusProps) {
  const currentStepIndex = steps.findIndex(s => s.id === status);

  return (
    <div className="memorial-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-memorial-900">交付状态</h3>
          {deliveredAt && status === 'DELIVERED' && (
            <p className="text-sm text-memorial-500 mt-1">
              交付时间：{format(deliveredAt, 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
            </p>
          )}
        </div>
        <span className={`
          inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium
          ${status === 'DELIVERED' ? 'bg-green-100 text-green-700' :
            status === 'UPLOADING' ? 'bg-blue-100 text-blue-700' :
            'bg-amber-100 text-amber-700'}
        `}>
          {status === 'DELIVERED' ? <CheckCircle2 className="w-4 h-4" /> :
           status === 'UPLOADING' ? <Upload className="w-4 h-4 animate-bounce" /> :
           <Clock className="w-4 h-4" />}
          {statusLabelMap[status]}
        </span>
      </div>

      <div className="relative">
        <div className="absolute top-5 left-0 right-0 h-1 bg-memorial-100 rounded-full">
          <div 
            className="h-full bg-gradient-to-r from-memorial-400 to-memorial-500 rounded-full transition-all duration-500"
            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
          />
        </div>

        <div className="flex justify-between relative">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isActive = index <= currentStepIndex;

            return (
              <div key={step.id} className="flex flex-col items-center relative">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300
                  ${isCompleted ? 'bg-green-500 text-white' :
                    isCurrent ? 'bg-memorial-500 text-white shadow-lg shadow-memorial-200' :
                    'bg-memorial-100 text-memorial-400'}
                `}>
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Icon className={`w-5 h-5 ${isCurrent ? 'animate-pulse' : ''}`} />
                  )}
                </div>
                <p className={`
                  text-xs mt-3 font-medium transition-colors duration-300
                  ${isActive ? 'text-memorial-800' : 'text-memorial-400'}
                `}>
                  {step.label}
                </p>
                <p className="text-xs text-memorial-400 mt-1 max-w-20 text-center hidden sm:block">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {status === 'DELIVERED' && (
        <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-100">
          <div className="flex items-start gap-3">
            <Star className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-green-800">服务已完成</p>
              <p className="text-xs text-green-600 mt-1">
                您可以查看现场照片和视频，并对我们的服务进行评价。您的反馈对我们非常重要！
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
