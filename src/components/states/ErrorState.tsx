'use client';

import { AlertTriangle, RefreshCw, XCircle } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  error?: Error | string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = '出错了',
  message = '加载数据时发生错误',
  error,
  onRetry,
  className = '',
}: ErrorStateProps) {
  const errorMessage = typeof error === 'string' ? error : error?.message;

  return (
    <div className={`flex flex-col items-center justify-center py-16 px-4 ${className}`}>
      <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 text-center max-w-md mb-2">
        {message}
      </p>
      {errorMessage && (
        <p className="text-xs text-red-500 bg-red-50 px-3 py-2 rounded-lg mb-4 max-w-md text-center">
          {errorMessage}
        </p>
      )}
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          重试
        </button>
      )}
    </div>
  );
}

interface ApiErrorStateProps {
  onRetry?: () => void;
  className?: string;
}

export function ApiErrorState({ onRetry, className }: ApiErrorStateProps) {
  return (
    <ErrorState
      title="API 请求失败"
      message="无法从服务器获取数据，请检查网络连接或稍后重试。"
      onRetry={onRetry}
      className={className}
    />
  );
}

interface NetworkErrorStateProps {
  onRetry?: () => void;
}

export function NetworkErrorState({ onRetry }: NetworkErrorStateProps) {
  return (
    <ErrorState
      title="网络连接失败"
      message="无法连接到服务器，请检查您的网络连接后重试。"
      onRetry={onRetry}
    />
  );
}

export function DatabaseErrorState() {
  return (
    <ErrorState
      title="数据库连接错误"
      message="无法连接到数据库，请确保 MySQL 服务正在运行并检查连接配置。"
    />
  );
}

interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
  className?: string;
}

export function ErrorBanner({ message, onDismiss, className = '' }: ErrorBannerProps) {
  return (
    <div className={`bg-red-50 border border-red-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-red-700">{message}</p>
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="text-red-400 hover:text-red-600 transition-colors"
          >
            <XCircle className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
