import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '../modules/user/auth'
import { setupI18nGuards } from './guards'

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
    component: () => import('../views/ConvertibleBond.vue'),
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
    meta: { title: '工具箱服务', requiresAuth: true },
  },
  {
    path: '/model',
    name: 'model',
    component: () => import('../views/FactorModel.vue'),
    meta: { title: '因子模型服务', requiresAuth: true },
  },
  {
    path: '/system',
    name: 'system',
    component: () => import('../views/SystemManagement.vue'),
    meta: { title: '系统管理服务', requiresAuth: true },
  },

  // 因子计算层
  {
    path: '/factor-database',
    name: 'factor-database',
    component: () => import('../views/FactorDatabase.vue'),
    meta: { title: '因子数据库服务', requiresAuth: true },
  },
  {
    path: '/factor-quality',
    name: 'factor-quality',
    component: () => import('../views/FactorQuality.vue'),
    meta: { title: '因子质量评估服务', requiresAuth: true },
  },
  {
    path: '/risk',
    name: 'factor-risk',
    component: () => import('../views/FactorRisk.vue'),
    meta: { title: '因子风险控制服务', requiresAuth: true },
  },
  {
    path: '/performance',
    name: 'performance',
    component: () => import('../views/PerformanceMonitor.vue'),
    meta: { title: '性能监控服务', requiresAuth: true },
  },

  // 智能分析层
  {
    path: '/ml-discovery',
    name: 'ml-discovery',
    component: () => import('../views/MlFactorDiscovery.vue'),
    meta: { title: '机器学习因子发现服务', requiresAuth: true },
  },
  {
    path: '/factor-selection',
    name: 'factor-selection',
    component: () => import('../views/FactorSelection.vue'),
    meta: { title: '智能因子选择服务', requiresAuth: true },
  },
  {
    path: '/adaptive-model',
    name: 'adaptive-model',
    component: () => import('../views/AdaptiveModel.vue'),
    meta: { title: '自适应因子模型服务', requiresAuth: true },
  },
  {
    path: '/intelligent-discovery',
    name: 'intelligent-discovery',
    component: () => import('../views/IntelligentDiscovery.vue'),
    meta: { title: '智能因子发现系统', requiresAuth: true },
  },

  // 策略执行层
  {
    path: '/strategy',
    name: 'strategy-list',
    component: () => import('../views/StrategyList.vue'),
    meta: { title: '策略管理服务', requiresAuth: true },
  },
  {
    path: '/strategy/:name',
    name: 'strategy-detail',
    component: () => import('../views/StrategyDetail.vue'),
    meta: { title: '策略详情', requiresAuth: true },
  },
  {
    path: '/factor-signal',
    name: 'factor-signal',
    component: () => import('../views/FactorSignal.vue'),
    meta: { title: '因子信号生成服务', requiresAuth: true },
  },
  {
    path: '/factor-portfolio-strategy',
    name: 'factor-portfolio-strategy',
    component: () => import('../views/FactorPortfolioStrategy.vue'),
    meta: { title: '因子组合策略服务', requiresAuth: true },
  },
  {
    path: '/multi-factor-optimizer',
    name: 'multi-factor-optimizer',
    component: () => import('../views/MultiFactorOptimizer.vue'),
    meta: { title: '多因子模型优化服务', requiresAuth: true },
  },

  // 风险管理层
  {
    path: '/factor-correlation',
    name: 'factor-correlation',
    component: () => import('../views/FactorCorrelation.vue'),
    meta: { title: '因子相关性分析服务', requiresAuth: true },
  },
  {
    path: '/performance-attribution',
    name: 'performance-attribution',
    component: () => import('../views/PerformanceAttribution.vue'),
    meta: { title: '绩效归因分析服务', requiresAuth: true },
  },
  {
    path: '/factor-risk-parity',
    name: 'factor-risk-parity',
    component: () => import('../views/FactorRiskParity.vue'),
    meta: { title: '因子风险平价服务', requiresAuth: true },
  },
  {
    path: '/cross-market-arbitrage',
    name: 'cross-market-arbitrage',
    component: () => import('../views/CrossMarketArbitrage.vue'),
    meta: { title: '跨市场套利服务', requiresAuth: true },
  },

  // 系统支撑层
  {
    path: '/monitor/gpu',
    name: 'gpu-monitor',
    component: () => import('../views/GpuMonitor.vue'),
    meta: { title: 'GPU加速计算服务', requiresAuth: true },
  },
  {
    path: '/streaming',
    name: 'streaming',
    component: () => import('../views/StreamingService.vue'),
    meta: { title: '实时流式计算服务', requiresAuth: true },
  },
  {
    path: '/multi-market',
    name: 'multi-market',
    component: () => import('../views/MultiMarketAdapter.vue'),
    meta: { title: '多市场适配器服务', requiresAuth: true },
  },
  {
    path: '/errors',
    name: 'errors',
    component: () => import('../views/ErrorMonitoring.vue'),
    meta: { title: '错误处理监控服务', requiresAuth: true },
  },
  {
    path: '/factor-microstructure',
    name: 'factor-microstructure',
    component: () => import('../views/FactorMicrostructure.vue'),
    meta: { title: '微观结构分析服务', requiresAuth: true },
  },
  {
    path: '/factor-time-series-forecast',
    name: 'factor-time-series-forecast',
    component: () => import('../views/FactorTimeSeriesForecast.vue'),
    meta: { title: '因子时序预测服务', requiresAuth: true },
  },

  // 兼容性路由（保留旧的路由以避免破坏现有功能）
  {
    path: '/factors',
    name: 'factors',
    component: () => import('../views/Factors.vue'),
    meta: { title: '因子中心' },
  },
  {
    path: '/table-demo',
    name: 'table-demo',
    component: () => import('../views/TableDemo.vue'),
    meta: { title: '通用表格演示' },
  },
  {
    path: '/backtest',
    name: 'backtest-config',
    component: () => import('../views/BacktestConfig.vue'),
    meta: { title: '回测配置', requiresAuth: true },
  },
  {
    path: '/backtest/results',
    name: 'backtest-results',
    component: () => import('../views/BacktestResults.vue'),
    meta: { title: '回测结果', requiresAuth: true },
  },
  {
    path: '/portfolio/optimization',
    name: 'portfolio-optimization',
    component: () => import('../views/PortfolioOptimization.vue'),
    meta: { title: '组合优化', requiresAuth: true },
  },
  {
    path: '/concept-sectors-demo',
    name: 'concept-sectors-demo',
    component: () => import('../views/ConceptSectorsDemo.vue'),
    meta: { title: '概念板块组件演示' },
  },
  {
    path: "/concept-sectors-test",
    name: "concept-sectors-test",
    component: () => import("../views/ConceptSectorsTest.vue"),
    meta: { title: "概念板块组件测试" },
  },
  {
    path: "/concept-sectors-debug",
    name: "concept-sectors-debug",
    component: () => import("../views/ConceptSectorsDebug.vue"),
    meta: { title: "概念板块组件调试" },
  },
]

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

// Setup i18n guards
setupI18nGuards(router)

// Auth guard
router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (!auth.accessToken) auth.loadFromStorage()
  
  if (to.meta?.requiresAuth && !auth.isAuthenticated) {
    return { path: '/settings', query: { redirect: to.fullPath } }
  }
  return true
})

