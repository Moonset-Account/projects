import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
  className?: string;
}

export function Loading({ size = 'md', text, fullScreen = false, className }: LoadingProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
  };

  if (fullScreen) {
    return (
      <div className={cn(
        'flex flex-col items-center justify-center gap-4 p-8',
        className
      )}>
        <Loader2 className={cn('animate-spin text-primary-500', sizeClasses[size])} />
        {text && (
          <p className="text-slate-400 text-sm">{text}</p>
        )}
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Loader2 className={cn('animate-spin text-primary-500', sizeClasses[size])} />
      {text && (
        <span className="text-slate-400 text-sm">{text}</span>
      )}
    </div>
  );
}

export function LoadingSpinner({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
  };

  return (
    <Loader2 className={cn('animate-spin text-primary-500', sizeClasses[size], className)} />
  );
}
