import { createEffect, createSignal, Show } from 'solid-js'

export default function Drawer({ 
  isOpen, 
  onClose, 
  title,
  children,
  footer
}: { 
  isOpen: boolean,
  onClose: () => void,
  title?: string,
  children: any,
  footer?: any
}) {
  const [animate, setAnimate] = createSignal(false)

  createEffect(() => {
    if (isOpen) {
      setAnimate(true)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
  })

  return (
    <Show when={animate}>
      <div class="fixed inset-0 z-40">
        <div 
          class={`drawer-overlay ${isOpen ? 'opacity-100' : 'opacity-0'}`}
          onClick={onClose}
        ></div>
        <div class={`drawer-panel ${isOpen ? 'open' : 'closed'} w-full max-w-xl`}>
          <div class="h-full flex flex-col">
            <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 class="text-lg font-semibold text-gray-900">{title || '详情'}</h3>
              <button 
                onClick={onClose}
                class="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div class="flex-1 overflow-y-auto px-6 py-4">
              {children}
            </div>
            {footer && (
              <div class="px-6 py-4 border-t border-gray-200 bg-gray-50">
                {footer}
              </div>
            )}
          </div>
        </div>
      </div>
    </Show>
  )
}
