import { Loader2, Package } from 'lucide-react';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
  fullPage?: boolean;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-10 h-10',
};

export default function Loading({ 
  size = 'md', 
  message = '加载中...',
  fullPage = false
}: LoadingProps) {
  if (fullPage) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-xl border border-gray-100 p-8">
        <div className="relative">
          <div className="w-20 h-20 bg-primary-50 rounded-full flex items-center justify-center mb-4">
            <Loader2 className={`w-10 h-10 text-primary-600 animate-spin`} />
          </div>
          <div className="absolute -top-1 -right-1">
            <Package className="w-5 h-5 text-primary-400" />
          </div>
        </div>
        <p className="text-gray-600 font-medium mt-4">{message}</p>
        <p className="text-gray-400 text-sm mt-1">请稍候，数据正在加载中</p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-4">
      <Loader2 className={`${sizeClasses[size]} text-primary-600 animate-spin`} />
      <span className="text-gray-600">{message}</span>
    </div>
  );
}

export function LoadingSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-6">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-100 rounded-lg animate-pulse"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-100 rounded w-1/3 animate-pulse"></div>
            <div className="h-3 bg-gray-100 rounded w-2/3 animate-pulse"></div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
          <div className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
          <div className="h-20 bg-gray-100 rounded-lg animate-pulse"></div>
        </div>
        <div className="space-y-3">
          <div className="h-10 bg-gray-100 rounded animate-pulse"></div>
          <div className="h-10 bg-gray-100 rounded animate-pulse"></div>
          <div className="h-10 bg-gray-100 rounded animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}

export function ButtonLoading({ text = '处理中...' }: { text?: string }) {
  return (
    <span className="flex items-center gap-2">
      <Loader2 className="w-4 h-4 animate-spin" />
      {text}
    </span>
  );
}
