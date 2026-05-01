import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

export function useClickOutside(
  element: Ref<HTMLElement | null>,
  callback: () => void
) {
  const handleClick = (event: MouseEvent) => {
    if (
      element.value &&
      event.target instanceof Node &&
      !element.value.contains(event.target)
    ) {
      callback()
    }
  }

  onMounted(() => {
    document.addEventListener('click', handleClick, true)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('click', handleClick, true)
  })
}

export const vClickOutside = {
  mounted(el: HTMLElement, binding: { value: () => void }) {
    const handleClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !el.contains(event.target)) {
        binding.value()
      }
    }
    ;(el as any).__clickOutsideHandler__ = handleClick
    document.addEventListener('click', handleClick, true)
  },
  unmounted(el: HTMLElement) {
    const handler = (el as any).__clickOutsideHandler__
    if (handler) {
      document.removeEventListener('click', handler, true)
    }
  }
}
