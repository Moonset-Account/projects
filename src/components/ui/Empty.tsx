'use client';

import { FileX, Search, Package, Server } from 'lucide-react';

interface EmptyProps {
  icon?: 'default' | 'search' | 'data' | 'device';
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

const iconMap = {
  default: FileX,
  search: Search,
  data: Package,
  device: Server,
};

export function Empty({ 
  icon = 'default', 
  title = '暂无数据', 
  description = '还没有任何内容，添加一些数据开始使用吧。',
  action 
}: EmptyProps) {
  const Icon = iconMap[icon];

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <Icon className="w-10 h-10 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm mb-6 max-w-md">{description}</p>
      {action}
    </div>
  );
}
