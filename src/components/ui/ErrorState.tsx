import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '~/utils';

interface ErrorStateProps {
  title?: string;
  message?: string;
  retry?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({ 
  title = '加载失败', 
  message = '抱歉，加载数据时出现错误。', 
  retry,
  action,
  className 
}: ErrorStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 text-center', className)}>
      <div className="rounded-full bg-error-50 p-6 mb-4">
        <AlertCircle className="h-12 w-12 text-error-500" />
      </div>
      <h3 className="text-lg font-medium text-gray-900">{title}</h3>
      <p className="mt-2 text-sm text-gray-500 max-w-sm">{message}</p>
      <div className="mt-6 flex gap-3">
        {retry && (
          <button
            onClick={retry}
            className="inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            重试
          </button>
        )}
        {action}
      </div>
    </div>
  );
}

interface AlertProps {
  type?: 'error' | 'warning' | 'success' | 'info';
  title?: string;
  message: string;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

export function Alert({ type = 'info', title, message, dismissible, onDismiss, className }: AlertProps) {
  const config = {
    error: {
      bg: 'bg-error-50',
      border: 'border-error-200',
      text: 'text-error-800',
      icon: AlertCircle,
    },
    warning: {
      bg: 'bg-warning-50',
      border: 'border-warning-200',
      text: 'text-warning-800',
      icon: AlertCircle,
    },
    success: {
      bg: 'bg-success-50',
      border: 'border-success-200',
      text: 'text-success-800',
      icon: AlertCircle,
    },
    info: {
      bg: 'bg-info-50',
      border: 'border-info-200',
      text: 'text-info-800',
      icon: AlertCircle,
    },
  };

  const { bg, border, text, icon: Icon } = config[type];

  return (
    <div className={cn('rounded-lg border p-4', bg, border, className)}>
      <div className="flex items-start">
        <Icon className={cn('h-5 w-5 mt-0.5', text)} />
        <div className="ml-3 flex-1">
          {title && <h4 className={cn('text-sm font-medium', text)}>{title}</h4>}
          <p className={cn('mt-1 text-sm', title ? 'opacity-90' : '')}>{message}</p>
        </div>
        {dismissible && (
          <button
            onClick={onDismiss}
            className={cn('ml-4 inline-flex rounded-md p-1 hover:bg-white/50 transition-colors', text)}
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
