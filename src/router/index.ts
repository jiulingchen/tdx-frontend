import {createRouter, createWebHistory, type RouteRecordRaw} from 'vue-router'
import {useAuthStore} from '../modules/user/auth'
import {setupI18nGuards} from './guards'

const routes: RouteRecordRaw[] = [
  // 特殊页面
  {
    path: '/',
    name: 'home',
    component: () => import('../views/Home.vue'),
    meta: { title: 'Dashboard' },
  },
  {
    path: '/docs',
    name: 'docs-center',
    component: () => import('../views/DocsCenter.vue'),
    meta: { title: '文档中心' },
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('../views/Settings.vue'),
    meta: { title: '系统设置' },
  },

  // 数据服务层
  {
    path: '/market',
    name: 'market',
    component: () => import('../views/Market.vue'),
    meta: { title: '股票数据服务' },
  },
  {
    path: '/kline-preview',
    name: 'kline-preview',
    component: () => import('../views/KlineChartPreview.vue'),
    meta: { title: 'K线图预览' },
  },
  {
    path: '/cb',
    name: 'cb',
    component: () => import('../views/ConvertibleBondData.vue'),
    meta: { title: '可转债数据服务' },
  },
  {
    path: '/etf',
    name: 'etf',
    component: () => import('../views/EtfData.vue'),
    meta: { title: 'ETF基金数据服务' },
  },
  {
    path: '/toolbox',
    name: 'toolbox',
    component: () => import('../views/Toolbox.vue'),
    meta: { title: '工具箱服务' }, // 移除了 requiresAuth: true
  },
  {
    path: '/model',
    name: 'model',
    component: () => import('../views/FactorModel.vue'),
    meta: { title: '因子模型' },
  },

  // 其他路由...
  {
    path: '/factors',
    name: 'factors',
    component: () => import('../views/Factors.vue'),
    meta: { title: '因子中心' },
  },
  {
    path: '/strategy-list',
    name: 'strategy-list',
    component: () => import('../views/StrategyList.vue'),
    meta: { title: '策略中心' },
  },
  {
    path: '/strategy/:id',
    name: 'strategy-detail',
    component: () => import('../views/StrategyDetail.vue'),
    meta: { title: '策略详情' },
  },
  {
    path: '/backtest-config',
    name: 'backtest-config',
    component: () => import('../views/BacktestConfig.vue'),
    meta: { title: '回测配置' },
  },
  {
    path: '/backtest-results',
    name: 'backtest-results',
    component: () => import('../views/BacktestResults.vue'),
    meta: { title: '回测结果' },
  },
  {
    path: '/portfolio-optimization',
    name: 'portfolio-optimization',
    component: () => import('../views/PortfolioOptimization.vue'),
    meta: { title: '组合优化' },
  },
  {
    path: '/performance-monitor',
    name: 'performance-monitor',
    component: () => import('../views/PerformanceMonitor.vue'),
    meta: { title: '性能监控' },
  },

  // 404页面
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFound.vue'),
    meta: { title: '页面未找到' },
  }
]

export const router = createRouter({
  history: createWebHistory(),
  routes
})

// 设置路由守卫
setupI18nGuards(router)

export default router