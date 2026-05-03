"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export default function ErrorState({
  title = "加载出错了",
  message = "抱歉，加载数据时出现了问题。请稍后重试。",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-danger-50 flex items-center justify-center mb-4">
        <AlertCircle className="w-10 h-10 text-danger-500" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 max-w-sm mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          重新加载
        </button>
      )}
    </div>
  );
}

export function ErrorCard({
  title,
  message,
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-danger-200">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-danger-500 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900 mb-1">
            {title || "出错了"}
          </h4>
          <p className="text-sm text-gray-500 mb-3">
            {message || "发生了未知错误"}
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              重试
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <ErrorState
            title="页面出错了"
            message="抱歉，页面出现了错误。请点击下方按钮重试。"
            onRetry={reset}
          />
        </div>
      </body>
    </html>
  );
}
