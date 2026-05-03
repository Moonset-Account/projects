import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  fullPage?: boolean;
}

export const Error: React.FC<ErrorProps> = ({
  title = '出错了',
  message = '抱歉，发生了一些错误，请稍后再试',
  onRetry,
  fullPage = false,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="mb-4 p-4 bg-red-50 rounded-full">
        <AlertTriangle className="w-12 h-12 text-red-500" />
      </div>
      <h3 className="text-lg font-medium text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm mb-6 max-w-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg border border-gray-300 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          重试
        </button>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-gray-50 z-50">
        {content}
      </div>
    );
  }

  return content;
};

export default Error;
