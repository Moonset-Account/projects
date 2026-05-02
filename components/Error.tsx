import { AlertTriangle, RefreshCw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ErrorProps {
  title?: string;
  message?: string;
  error?: Error | null;
  onRetry?: () => void;
  fullPage?: boolean;
}

export default function Error({
  title = '出错了',
  message = '加载数据时发生错误，请重试',
  error,
  onRetry,
  fullPage = false,
}: ErrorProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = () => {
    if (onRetry) {
      setIsRetrying(true);
      onRetry();
      setTimeout(() => setIsRetrying(false), 2000);
    }
  };

  if (fullPage) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-xl border border-red-100">
        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="w-12 h-12 text-red-500" />
        </div>
        
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-500 text-center max-w-sm mb-2">{message}</p>
        
        {error && process.env.NODE_ENV === 'development' && (
          <div className="mt-4 p-4 bg-red-50 rounded-lg max-w-full overflow-auto">
            <p className="text-sm text-red-600 font-mono">{error.message}</p>
            {error.stack && (
              <details className="mt-2">
                <summary className="text-sm text-red-500 cursor-pointer">查看堆栈信息</summary>
                <pre className="mt-2 text-xs text-red-400 whitespace-pre-wrap">{error.stack}</pre>
              </details>
            )}
          </div>
        )}
        
        {onRetry && (
          <button
            onClick={handleRetry}
            disabled={isRetrying}
            className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? '重试中...' : '重新加载'}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <XCircle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-red-800">{title}</h4>
          <p className="text-sm text-red-600 mt-1">{message}</p>
          {onRetry && (
            <button
              onClick={handleRetry}
              className="mt-2 text-sm text-red-600 hover:text-red-700 underline flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              重试
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return (
    <Error
      title="网络连接失败"
      message="无法连接到服务器，请检查您的网络连接后重试。"
      onRetry={onRetry}
      fullPage
    />
  );
}

export function NotFoundError({ resource = '资源', onBack }: { resource?: string; onBack?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 bg-white rounded-xl border border-gray-100">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
        <XCircle className="w-12 h-12 text-gray-400" />
      </div>
      
      <h3 className="text-lg font-semibold text-gray-800 mb-2">{resource}不存在</h3>
      <p className="text-gray-500 text-center max-w-sm mb-6">
        您访问的{resource}可能已被删除或不存在。请检查链接是否正确。
      </p>
      
      {onBack && (
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
        >
          返回上一页
        </button>
      )}
    </div>
  );
}

export function ValidationError({ errors }: { errors: string[] }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="text-sm font-medium text-red-800">表单验证失败</h4>
          <ul className="mt-2 space-y-1">
            {errors.map((error, index) => (
              <li key={index} className="text-sm text-red-600 flex items-start gap-2">
                <span className="text-red-400">•</span>
                {error}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
