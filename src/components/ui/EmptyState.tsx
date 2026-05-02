import React from 'react';
import { FileText, Inbox, AlertCircle } from 'lucide-react';
import { cn } from '~/utils';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
      <div className="rounded-full bg-gray-100 p-6 mb-4">
        {icon || <Inbox className="h-12 w-12 text-gray-400" />}
      </div>
      <h3 className="text-lg font-medium text-gray-900">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-gray-500 max-w-sm">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function EmptyDataTable({ message, action }: { message: string; action?: React.ReactNode }) {
  return (
    <EmptyState
      title="暂无数据"
      description={message}
      icon={<FileText className="h-12 w-12 text-gray-400" />}
      action={action}
    />
  );
}
