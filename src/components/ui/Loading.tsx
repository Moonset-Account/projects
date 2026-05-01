'use client';

import { Loader2, PawPrint } from 'lucide-react';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

export function Loading({ size = 'md', text, fullScreen = false }: LoadingProps) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-3 p-4">
      <div className="relative">
        <Loader2 className={`${sizeClasses[size]} text-memorial-500 animate-spin`} />
        <PawPrint className={`absolute inset-0 m-auto ${size === 'lg' ? 'w-4 h-4' : size === 'md' ? 'w-3 h-3' : 'w-2 h-2'} text-memorial-400 animate-pulse-soft`} />
      </div>
      {text && (
        <p className="text-memorial-600 text-sm">{text}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-memorial-50/90 flex items-center justify-center z-50">
        {content}
      </div>
    );
  }

  return content;
}

export function CardSkeleton() {
  return (
    <div className="memorial-card p-6 animate-pulse">
      <div className="skeleton h-48 w-full rounded-lg mb-4" />
      <div className="skeleton h-6 w-3/4 rounded mb-2" />
      <div className="skeleton h-4 w-full rounded mb-1" />
      <div className="skeleton h-4 w-2/3 rounded mb-4" />
      <div className="flex gap-2">
        <div className="skeleton h-8 w-16 rounded" />
        <div className="skeleton h-8 w-16 rounded" />
      </div>
    </div>
  );
}

export function ListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="memorial-card p-4 animate-pulse">
          <div className="flex gap-4">
            <div className="skeleton w-16 h-16 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-5 w-1/2 rounded" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-3/4 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
