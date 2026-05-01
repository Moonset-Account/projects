'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryText?: string;
  fullScreen?: boolean;
}

export function ErrorState({
  title = '加载出错了',
  description = '抱歉，发生了一些意外。请稍后重试。',
  onRetry,
  retryText = '重试',
  fullScreen = false,
}: ErrorStateProps) {
  const content = (
    <div className="flex flex-col items-center justify-center py-12 px-6">
      <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8 text-rose-500" />
      </div>
      <h3 className="text-lg font-medium text-memorial-800 mb-2">{title}</h3>
      <p className="text-memorial-500 text-center text-sm max-w-xs mb-6">
        {description}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 bg-memorial-600 text-white rounded-lg hover:bg-memorial-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          {retryText}
        </button>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-memorial-50 flex items-center justify-center z-50">
        {content}
      </div>
    );
  }

  return content;
}
