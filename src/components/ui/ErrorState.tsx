import { AlertTriangle, RefreshCw } from 'lucide-react'
import { cn } from '@/utils/cn'

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
  fullScreen?: boolean
  className?: string
}

export function ErrorState({
  title = '出错了',
  message,
  onRetry,
  fullScreen = false,
  className,
}: ErrorStateProps) {
  const content = (
    <div className={cn('flex flex-col items-center justify-center py-12 px-4 text-center', className)}>
      <div className='w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4'>
        <AlertTriangle className='w-8 h-8 text-red-500' />
      </div>
      <h3 className='text-gray-700 font-medium mb-1'>{title}</h3>
      <p className='text-gray-500 text-sm mb-4 max-w-md'>{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className='flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors'
        >
          <RefreshCw className='w-4 h-4' />
          重试
        </button>
      )}
    </div>
  )

  if (fullScreen) {
    return (
      <div className='fixed inset-0 flex items-center justify-center bg-white z-50'>
        {content}
      </div>
    )
  }

  return content
}
