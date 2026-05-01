export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  modules: [],
  app: {
    head: {
      title: '废品回收站过磅结算系统',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '废品回收站实时过磅价格公示与支付系统' }
      ]
    }
  }
})
