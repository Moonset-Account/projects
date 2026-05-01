export function Loading({ text = '加载中...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-gray-200"></div>
        <div className="absolute top-0 left-0 w-12 h-12 rounded-full border-4 border-blue-600 border-t-transparent animate-spin"></div>
      </div>
      <p className="mt-4 text-gray-600 text-sm">{text}</p>
    </div>
  );
}

export function ButtonLoading() {
  return (
    <div className="inline-flex items-center">
      <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin mr-2"></div>
      <span>处理中...</span>
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-200 rounded ${className}`}></div>
  );
}

export function TableSkeleton({ columns = 4, rows = 5 }: { columns?: number; rows?: number }) {
  return (
    <div className="overflow-hidden border border-gray-200 rounded-lg">
      <div className="bg-gray-50 px-4 py-3 border-b">
        <Skeleton className="h-6 w-48" />
      </div>
      <div className="divide-y divide-gray-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center px-4 py-3">
            {Array.from({ length: columns }).map((_, j) => (
              <div key={j} className="flex-1">
                <Skeleton className={`h-4 ${j === 0 ? 'w-32' : 'w-24'}`} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
