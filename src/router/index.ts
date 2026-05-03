import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/harvest'
  },
  {
    path: '/harvest',
    name: 'Harvest',
    component: () => import('../views/HarvestPlan.vue'),
    meta: { title: '采摘计划' }
  },
  {
    path: '/delivery',
    name: 'Delivery',
    component: () => import('../views/DeliveryRoute.vue'),
    meta: { title: '配送路线' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || 'Farm CSA'} - 蔬菜箱采摘与配送系统`
  next()
})

export default router
