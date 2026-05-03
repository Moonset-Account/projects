import { For } from 'solid-js'

export default function ErrorComponent({ 
  message = '加载失败', 
  details,
  onRetry 
}: { 
  message?: string, 
  details?: string[],
  onRetry?: () => void 
}) {
  return (
    <div class="flex flex-col items-center justify-center py-16">
      <div class="bg-red-50 rounded-full p-4">
        <svg class="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <p class="mt-4 text-gray-700 text-base font-medium">{message}</p>
      {details && details.length > 0 && (
        <div class="mt-2 text-sm text-gray-500 max-w-md text-center">
          <For each={details}>
            {(detail) => <p>{detail}</p>}
          </For>
        </div>
      )}
      {onRetry && (
        <button 
          onClick={onRetry}
          class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
        >
          重试
        </button>
      )}
    </div>
  )
}
