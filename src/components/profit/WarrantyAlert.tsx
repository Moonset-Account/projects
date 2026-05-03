'use client';

import { Phone } from '@/types';
import { AlertTriangle, Calendar, Smartphone } from 'lucide-react';

interface WarrantyAlertProps {
  phones: Phone[];
}

export default function WarrantyAlert({ phones }: WarrantyAlertProps) {
  const now = new Date();
  const thirtyDaysLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const expiringSoon = phones
    .filter(p => {
      if (!p.warrantyExpiry) return false;
      const expiry = new Date(p.warrantyExpiry);
      return expiry > now && expiry <= thirtyDaysLater;
    })
    .sort((a, b) => new Date(a.warrantyExpiry!).getTime() - new Date(b.warrantyExpiry!).getTime());

  const getDaysUntilExpiry = (date: Date) => {
    const diff = new Date(date).getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  if (expiringSoon.length === 0) {
    return null;
  }

  return (
    <div className="card border-warning-300 bg-warning-50">
      <div className="card-header border-warning-200 bg-warning-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-warning-200 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-warning-700" />
          </div>
          <div>
            <h3 className="font-semibold text-warning-900">质保到期提醒</h3>
            <p className="text-sm text-warning-700">有 {expiringSoon.length} 台手机质保即将到期</p>
          </div>
        </div>
      </div>
      <div className="card-body">
        <div className="space-y-3">
          {expiringSoon.map(phone => {
            const daysUntil = getDaysUntilExpiry(phone.warrantyExpiry!);
            return (
              <div
                key={phone.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  daysUntil <= 7 ? 'bg-danger-100' : 'bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Smartphone className={`w-5 h-5 ${
                    daysUntil <= 7 ? 'text-danger-600' : 'text-gray-400'
                  }`} />
                  <div>
                    <p className="font-medium text-gray-900">
                      {phone.brand} {phone.model}
                    </p>
                    <p className="text-sm text-gray-500 font-mono">{phone.imei}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-semibold ${
                    daysUntil <= 7 ? 'text-danger-600' : 'text-warning-600'
                  }`}>
                    {daysUntil} 天后到期
                  </p>
                  <p className="text-xs text-gray-500 flex items-center gap-1 justify-end">
                    <Calendar className="w-3 h-3" />
                    {new Date(phone.warrantyExpiry!).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
