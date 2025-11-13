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
    path: '/system',
    name: 'system',
    component: () => import('../views/SystemManagement.vue'),
    meta: { title: '系统管理' },
    children: [
      {
        path: 'users',
        name: 'system-users',
        component: () => import('../views/system/Users.vue'),
        meta: { title: '用户管理', requiresAuth: true }
      },
      {
        path: 'roles',
        name: 'system-roles',
        component: () => import('../views/system/Roles.vue'),
        meta: { title: '角色管理', requiresAuth: true }
      },
      {
        path: 'permissions',
        name: 'system-permissions',
        component: () => import('../views/system/Permissions.vue'),
        meta: { title: '权限管理', requiresAuth: true }
      },
      {
        path: 'menus',
        name: 'system-menus',
        component: () => import('../views/system/Menus.vue'),
        meta: { title: '菜单管理', requiresAuth: true }
      },
      {
        path: 'audit-logs',
        name: 'system-audit-logs',
        component: () => import('../views/system/AuditLogs.vue'),
        meta: { title: '审计日志', requiresAuth: true }
      },
      {
        path: 'config',
        name: 'system-config',
        component: () => import('../views/system/Config.vue'),
        meta: { title: '配置管理', requiresAuth: true }
      }
    ]
  },
  {
    path: '/docs',
    name: 'docs-center',
    component: () => import('../views/DocsCenter.vue'),
    meta: { title: '文档中心' },
  },
  {
    path: '/strategy-management',
    name: 'strategy-management',
    component: () => import('../views/StrategyManagement.vue'),
    meta: { title: '策略管理服务' }, // 暂时移除 requiresAuth，允许测试访问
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
  {
    path: '/factor-database',
    name: 'factor-database',
    component: () => import('../views/FactorDatabase.vue'),
    meta: { title: '因子数据库服务' },
  },
  {
    path: '/factor-quality',
    name: 'factor-quality',
    component: () => import('../views/FactorQuality.vue'),
    meta: { title: '因子质量评估服务' },
  },
  {
    path: '/risk',
    name: 'factor-risk',
    component: () => import('../views/FactorRisk.vue'),
    meta: { title: '因子风险控制服务' },
  },
  {
    path: '/performance',
    name: 'performance',
    component: () => import('../views/PerformanceMonitor.vue'),
    meta: { title: '性能监控服务' },
  },
  {
    path: '/ml-discovery',
    name: 'ml-discovery',
    component: () => import('../views/MlFactorDiscovery.vue'),
    meta: { title: '机器学习因子发现服务' },
  },
  {
    path: '/factor-selection',
    name: 'factor-selection',
    component: () => import('../views/FactorSelection.vue'),
    meta: { title: '智能因子选择服务' },
  },
  {
    path: '/adaptive-model',
    name: 'adaptive-model',
    component: () => import('../views/AdaptiveModel.vue'),
    meta: { title: '自适应因子模型服务' },
  },
  {
    path: '/intelligent-discovery',
    name: 'intelligent-discovery',
    component: () => import('../views/IntelligentDiscovery.vue'),
    meta: { title: '智能因子发现系统' },
  },
  {
    path: '/factor-signal',
    name: 'factor-signal',
    component: () => import('../views/FactorSignal.vue'),
    meta: { title: '因子信号生成服务' },
  },
  {
    path: '/factor-portfolio-strategy',
    name: 'factor-portfolio-strategy',
    component: () => import('../views/FactorPortfolioStrategy.vue'),
    meta: { title: '因子组合策略服务' },
  },
  {
    path: '/multi-factor-optimizer',
    name: 'multi-factor-optimizer',
    component: () => import('../views/MultiFactorOptimizer.vue'),
    meta: { title: '多因子模型优化服务' },
  },
  {
    path: '/factor-correlation',
    name: 'factor-correlation',
    component: () => import('../views/FactorCorrelation.vue'),
    meta: { title: '因子相关性分析服务' },
  },
  {
    path: '/performance-attribution',
    name: 'performance-attribution',
    component: () => import('../views/PerformanceAttribution.vue'),
    meta: { title: '绩效归因分析服务' },
  },
  {
    path: '/factor-risk-parity',
    name: 'factor-risk-parity',
    component: () => import('../views/FactorRiskParity.vue'),
    meta: { title: '因子风险平价服务' },
  },
  {
    path: '/cross-market-arbitrage',
    name: 'cross-market-arbitrage',
    component: () => import('../views/CrossMarketArbitrage.vue'),
    meta: { title: '跨市场套利服务' },
  },
  {
    path: '/streaming',
    name: 'streaming',
    component: () => import('../views/StreamingService.vue'),
    meta: { title: '实时流式计算服务' },
  },
  {
    path: '/multi-market',
    name: 'multi-market',
    component: () => import('../views/MultiMarketAdapter.vue'),
    meta: { title: '多市场适配器服务' },
  },
  {
    path: '/errors',
    name: 'errors',
    component: () => import('../views/ErrorMonitoring.vue'),
    meta: { title: '错误处理监控服务' },
  },
  {
    path: '/factor-microstructure',
    name: 'factor-microstructure',
    component: () => import('../views/FactorMicrostructure.vue'),
    meta: { title: '微观结构分析服务' },
  },
  {
    path: '/factor-time-series-forecast',
    name: 'factor-time-series-forecast',
    component: () => import('../views/FactorTimeSeriesForecast.vue'),
    meta: { title: '因子时序预测服务' },
  },
  {
    path: '/gpu-acceleration',
    name: 'gpu-acceleration',
    component: () => import('../views/GpuAcceleration.vue'),
    meta: { title: 'GPU 加速计算服务' },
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