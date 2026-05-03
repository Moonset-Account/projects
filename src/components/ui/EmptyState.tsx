'use client';

import { Inbox, Search, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: 'inbox' | 'search' | 'error';
  action?: React.ReactNode;
}

export default function EmptyState({ 
  title, 
  description, 
  icon = 'inbox',
  action 
}: EmptyStateProps) {
  const IconComponent = {
    inbox: Inbox,
    search: Search,
    error: AlertCircle,
  }[icon];

  const iconColorClass = icon === 'error' ? 'text-red-400' : 'text-neutral-400';

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className={`w-16 h-16 mb-4 ${iconColorClass}`}>
        <IconComponent className="w-full h-full" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-medium text-neutral-800 mb-2">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-neutral-500 mb-6 max-w-md">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
