'use client';

interface ErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  onBack?: () => void;
}

export default function Error({
  title = '出错了',
  message = '请稍后重试或联系技术支持',
  onRetry,
  onBack,
}: ErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
        <svg
          className="w-10 h-10 text-red-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 text-sm max-w-sm mb-6">{message}</p>
      <div className="flex gap-3">
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors"
          >
            重试
          </button>
        )}
        {onBack && (
          <button
            onClick={onBack}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
          >
            返回
          </button>
        )}
      </div>
    </div>
  );
}

export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return (
    <Error
      title="网络连接失败"
      message="请检查网络连接后重试"
      onRetry={onRetry}
    />
  );
}

export function DataFetchError({ onRetry }: { onRetry?: () => void }) {
  return (
    <Error
      title="数据加载失败"
      message="服务器响应异常，请稍后重试"
      onRetry={onRetry}
    />
  );
}

export function PermissionError() {
  return (
    <Error
      title="权限不足"
      message="您没有权限访问此页面"
    />
  );
}
