'use client';

import { cn } from '@/lib/utils';

interface ErrorProps {
  title?: string;
  description?: string;
  error?: Error | string;
  onRetry?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export function Error({
  title = '出错了',
  description = '发生了一个错误，请稍后重试',
  error,
  onRetry,
  action,
  className,
}: ErrorProps) {
  const errorMessage = typeof error === 'string' ? error : error?.message;

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-12 px-4 text-center',
        className
      )}
    >
      <div className="mb-4 text-danger-300">
        <svg
          className="w-16 h-16"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <h3 className="text-base font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-2 max-w-xs">{description}</p>
      {errorMessage && (
        <p className="text-xs text-danger-500 bg-danger-50 px-3 py-1 rounded-full mb-4 max-w-sm break-all">
          {errorMessage}
        </p>
      )}
      <div className="flex gap-2 mt-2">
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 bg-primary-500 text-white text-sm font-medium rounded-lg hover:bg-primary-600 transition-colors"
          >
            重试
          </button>
        )}
        {action}
      </div>
    </div>
  );
}

interface NetworkErrorProps {
  onRetry?: () => void;
  className?: string;
}

export function NetworkError({ onRetry, className }: NetworkErrorProps) {
  return (
    <Error
      title="网络连接失败"
      description="请检查您的网络连接，然后重试"
      onRetry={onRetry}
      className={className}
    />
  );
}

interface ServerErrorProps {
  onRetry?: () => void;
  className?: string;
}

export function ServerError({ onRetry, className }: ServerErrorProps) {
  return (
    <Error
      title="服务器错误"
      description="服务器遇到了问题，请稍后再试"
      onRetry={onRetry}
      className={className}
    />
  );
}

interface PermissionErrorProps {
  className?: string;
}

export function PermissionError({ className }: PermissionErrorProps) {
  return (
    <Error
      title="无权限访问"
      description="您没有权限访问此页面或执行此操作"
      className={className}
    />
  );
}
