import { defineNuxtPlugin } from '#app'
import { vClickOutside } from '~/composables/useClickOutside'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('click-outside', vClickOutside)
})
