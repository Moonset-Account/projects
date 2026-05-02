import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  fullScreen?: boolean;
  className?: string;
}

export function ErrorState({
  title = '出错了',
  message = '加载数据时遇到问题，请重试',
  onRetry,
  fullScreen = false,
  className,
}: ErrorStateProps) {
  if (fullScreen) {
    return (
      <div className={cn(
        'min-h-[400px] flex flex-col items-center justify-center p-8',
        className
      )}>
        <div className="w-16 h-16 rounded-full bg-danger-500/10 flex items-center justify-center mb-4">
          <AlertCircle className="w-8 h-8 text-danger-500" />
        </div>
        <h3 className="text-slate-200 font-medium mb-2">{title}</h3>
        <p className="text-slate-500 text-sm mb-4 max-w-xs text-center">
          {message}
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            重试
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={cn(
      'flex items-center gap-3 p-4 bg-danger-500/5 border border-danger-500/20 rounded-lg',
      className
    )}>
      <AlertCircle className="w-5 h-5 text-danger-500 flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-slate-200 text-sm font-medium">{title}</p>
        <p className="text-slate-500 text-xs">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" />
          重试
        </button>
      )}
    </div>
  );
}
