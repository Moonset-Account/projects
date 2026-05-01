'use client';

import { useState } from 'react';
import Image from 'next/image';
import { 
  CheckCircle2, 
  Pet, 
  Package as PackageIcon, 
  Calendar, 
  Clock, 
  MessageSquare,
  Edit,
  X,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { Package, Pet } from '@/lib/types';

interface OrderSummaryProps {
  selectedPackage: Package | null;
  selectedDate: Date | null;
  selectedTimeSlot: string | null;
  pet: Pet;
  message: string;
  onMessageChange: (msg: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  onBack: () => void;
}

export function OrderSummary({
  selectedPackage,
  selectedDate,
  selectedTimeSlot,
  pet,
  message,
  onMessageChange,
  onSubmit,
  isSubmitting,
  onBack,
}: OrderSummaryProps) {
  const [showEdit, setShowEdit] = useState(false);

  if (!selectedPackage || !selectedDate || !selectedTimeSlot) {
    return null;
  }

  const canSubmit = selectedPackage && selectedDate && selectedTimeSlot;

  return (
    <div className="memorial-card p-6 sticky top-6">
      <h3 className="text-lg font-semibold text-memorial-900 mb-6 flex items-center gap-2">
        <CheckCircle2 className="w-5 h-5 text-memorial-500" />
        订单确认
      </h3>

      <div className="space-y-5">
        <div className="flex items-center gap-3 p-3 bg-memorial-50 rounded-lg">
          <div className="w-12 h-12 rounded-full bg-memorial-200 overflow-hidden relative flex-shrink-0">
            {pet.avatarUrl ? (
              <Image src={pet.avatarUrl} alt={pet.name} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Pet className="w-6 h-6 text-memorial-400" />
              </div>
            )}
          </div>
          <div>
            <p className="font-medium text-memorial-800">{pet.name}</p>
            <p className="text-xs text-memorial-500">{pet.species} · {pet.breed || '未知品种'}</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <PackageIcon className="w-5 h-5 text-memorial-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-memorial-500">套餐</p>
              <p className="font-medium text-memorial-800">{selectedPackage.name}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Calendar className="w-5 h-5 text-memorial-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-memorial-500">日期</p>
              <p className="font-medium text-memorial-800">
                {format(selectedDate, 'yyyy年MM月dd日 EEEE', { locale: zhCN })}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-memorial-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-memorial-500">时段</p>
              <p className="font-medium text-memorial-800">{selectedTimeSlot}</p>
            </div>
          </div>
        </div>

        <div className="border-t border-memorial-100 pt-4">
          <button
            onClick={() => setShowEdit(!showEdit)}
            className="flex items-center gap-2 text-sm text-memorial-600 hover:text-memorial-800 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            {message ? '编辑寄语' : '添加寄语'}
            {message ? <Edit className="w-3.5 h-3.5" /> : null}
          </button>

          {message && !showEdit && (
            <div className="mt-3 p-3 bg-memorial-50 rounded-lg">
              <p className="text-sm text-memorial-700 italic">"{message}"</p>
            </div>
          )}

          {showEdit && (
            <div className="mt-3">
              <div className="relative">
                <textarea
                  value={message}
                  onChange={(e) => onMessageChange(e.target.value)}
                  placeholder="写下您想对爱宠说的话，我们会帮您传达..."
                  className="w-full p-3 pr-10 border border-memorial-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-memorial-400 focus:border-transparent"
                  rows={3}
                  maxLength={200}
                />
                <button
                  onClick={() => setShowEdit(false)}
                  className="absolute top-2 right-2 p-1 hover:bg-memorial-100 rounded"
                >
                  <X className="w-4 h-4 text-memorial-400" />
                </button>
              </div>
              <p className="text-xs text-memorial-400 mt-1 text-right">
                {message.length}/200
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-memorial-200 pt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-memorial-600">套餐价格</span>
            <span className="text-lg font-bold text-memorial-600">¥{selectedPackage.price}</span>
          </div>
          <p className="text-xs text-memorial-400 mt-1">* 价格已包含所有服务，无隐藏费用</p>
        </div>

        <div className="space-y-3">
          <button
            onClick={onSubmit}
            disabled={!canSubmit || isSubmitting}
            className="w-full memorial-button py-3.5 text-base font-medium flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                提交中...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                确认预约
              </>
            )}
          </button>

          <button
            onClick={onBack}
            className="w-full py-2 text-sm text-memorial-500 hover:text-memorial-700 transition-colors"
          >
            返回修改
          </button>
        </div>
      </div>
    </div>
  );
}
