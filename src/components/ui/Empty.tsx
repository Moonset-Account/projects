'use client';

import { Inbox } from 'lucide-react';

interface EmptyProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export default function Empty({
  title = '暂无数据',
  description = '添加一些数据来开始使用',
  action,
}: EmptyProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Inbox className="w-10 h-10 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-gray-500 text-sm mb-4 text-center max-w-xs">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
