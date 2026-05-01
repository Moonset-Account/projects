// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  future: {
    compatibilityVersion: 4
  },
  
  modules: [],
  
  vite: {
    optimizeDeps: {
      include: ['chart.js', 'dayjs']
    }
  },
  
  nitro: {
    preset: 'node-server'
  },
  
  runtimeConfig: {
    public: {
      apiBase: '/api'
    }
  },
  
  typescript: {
    typeCheck: false,
    strict: true
  }
})
