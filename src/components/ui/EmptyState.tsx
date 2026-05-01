'use client';

import { PawPrint, Calendar, Image, Package, MessageSquareHeart } from 'lucide-react';

interface EmptyStateProps {
  icon?: 'paw' | 'calendar' | 'image' | 'package' | 'message';
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

const iconMap = {
  paw: PawPrint,
  calendar: Calendar,
  image: Image,
  package: Package,
  message: MessageSquareHeart,
};

export function EmptyState({
  icon = 'paw',
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  const Icon = iconMap[icon];

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-6 ${className}`}>
      <div className="w-20 h-20 bg-memorial-100 rounded-full flex items-center justify-center mb-4">
        <Icon className="w-10 h-10 text-memorial-400" />
      </div>
      <h3 className="text-lg font-medium text-memorial-800 mb-2">{title}</h3>
      {description && (
        <p className="text-memorial-500 text-center text-sm max-w-xs mb-6">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
