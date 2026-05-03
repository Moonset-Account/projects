export default function Loading({ message = '加载中...' }: { message?: string }) {
  return (
    <div class="flex flex-col items-center justify-center py-12">
      <div class="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
      <p class="mt-4 text-gray-500 text-sm">{message}</p>
    </div>
  )
}
