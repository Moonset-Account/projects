'use client';

import { Phone } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import { Smartphone, Calendar, ChevronRight } from 'lucide-react';

interface PhoneCardProps {
  phone: Phone;
  onClick?: () => void;
}

export default function PhoneCard({ phone, onClick }: PhoneCardProps) {
  const totalRepairCost = phone.repairs?.reduce((sum, r) => sum + r.cost, 0) || 0;
  const estimatedValue = phone.inspection?.estimatedValue || 0;

  return (
    <div
      onClick={onClick}
      className="card p-4 hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
            <Smartphone className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {phone.brand} {phone.model}
            </h3>
            <p className="text-sm text-gray-500">
              {phone.storage} · {phone.color}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={phone.status as any} />
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-gray-500">IMEI</p>
          <p className="text-sm font-mono text-gray-700">{phone.imei}</p>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4 text-gray-400" />
          <p className="text-xs text-gray-500">
            {new Date(phone.createdAt).toLocaleDateString('zh-CN')}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-gray-500">收购价</p>
          <p className="text-sm font-semibold text-gray-900">¥{phone.purchasePrice.toFixed(0)}</p>
        </div>
        {totalRepairCost > 0 && (
          <div>
            <p className="text-xs text-gray-500">维修成本</p>
            <p className="text-sm font-semibold text-danger-600">¥{totalRepairCost.toFixed(0)}</p>
          </div>
        )}
        {estimatedValue > 0 && (
          <div>
            <p className="text-xs text-gray-500">预估价值</p>
            <p className="text-sm font-semibold text-success-600">¥{estimatedValue.toFixed(0)}</p>
          </div>
        )}
        {phone.salePrice && (
          <div>
            <p className="text-xs text-gray-500">销售价</p>
            <p className="text-sm font-semibold text-primary-600">¥{phone.salePrice.toFixed(0)}</p>
          </div>
        )}
      </div>
    </div>
  );
}
