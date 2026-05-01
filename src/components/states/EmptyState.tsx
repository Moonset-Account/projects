'use client';

import { Package, Search, BarChart3, Inbox } from 'lucide-react';
import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 ${className}`}>
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        {icon || (
          <Inbox className="w-8 h-8 text-gray-400" />
        )}
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-gray-500 text-center max-w-md mb-4">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function NoDataEmpty({ description }: { description?: string }) {
  return (
    <EmptyState
      icon={<BarChart3 className="w-8 h-8 text-gray-400" />}
      title="暂无数据"
      description={description || "当前筛选条件下没有数据，请尝试调整筛选条件。"}
    />
  );
}

export function NoSalesDataEmpty() {
  return (
    <EmptyState
      icon={<BarChart3 className="w-8 h-8 text-gray-400" />}
      title="暂无销售数据"
      description="当前所选时间范围内没有销售数据，请尝试调整时间范围或选择其他 SKU。"
    />
  );
}

export function NoShipmentsEmpty() {
  return (
    <EmptyState
      icon={<Package className="w-8 h-8 text-gray-400" />}
      title="暂无在途批次"
      description="当前没有在途的货运批次，所有货物可能已送达或尚未发货。"
    />
  );
}

export function NoSearchResultsEmpty({ query }: { query: string }) {
  return (
    <EmptyState
      icon={<Search className="w-8 h-8 text-gray-400" />}
      title="未找到匹配结果"
      description={`没有找到与 \"${query}\" 匹配的内容，请尝试使用其他关键词搜索。`}
    />
  );
}
