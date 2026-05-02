import React from 'react';
import { TrendingUp, TrendingDown, Minus, Loader2 } from 'lucide-react';
import { StatCardProps } from '~/types';
import { cn } from '~/utils';

export function StatCard({ title, value, change, trend, icon, loading }: StatCardProps) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-success-600' : trend === 'down' ? 'text-error-600' : 'text-gray-500';

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          {loading ? (
            <div className="mt-2 flex items-center">
              <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
            </div>
          ) : (
            <p className="mt-2 text-3xl font-semibold text-gray-900">{value}</p>
          )}
          {change && (
            <p className="mt-2 flex items-center text-sm">
              <TrendIcon className={cn('mr-1 h-4 w-4', trendColor)} />
              <span className={trendColor}>{change}</span>
              <span className="text-gray-500 ml-1">较上周</span>
            </p>
          )}
        </div>
        {icon && (
          <div className="rounded-full bg-primary-50 p-3">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
