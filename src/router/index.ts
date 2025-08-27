import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/Home.vue'),
    meta: { title: 'Dashboard' },
  },
  {
    path: '/market',
    name: 'market',
    component: () => import('../views/Market.vue'),
    meta: { title: '市场数据' },
  },
  {
    path: '/table-demo',
    name: 'table-demo',
    component: () => import('../views/TableDemo.vue'),
    meta: { title: '通用表格演示' },
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})
