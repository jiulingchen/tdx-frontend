import type {NavigationStructure} from '../types/navigation'

export const navigationStructure: NavigationStructure = [
  {
    key: 'data_service',
    label: 'layer.data_service',
    items: [
      { key: 'market', label: 'nav.market', path: '/market' },
      { key: 'cb', label: 'nav.cb', path: '/cb' },
      { key: 'etf', label: 'nav.etf', path: '/etf' },
      { key: 'toolbox', label: 'nav.toolbox', path: '/toolbox' }, // 移除了 requiresAuth: true
      { key: 'model', label: 'nav.model', path: '/model' }, // 移除了 requiresAuth: true
      { key: 'system', label: 'nav.system', path: '/system' }
    ]
  },
  {
    key: 'factor_calculation',
    label: 'layer.factor_calculation',
    items: [
      { key: 'factor_database', label: 'nav.factor_database', path: '/factor-database' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'factor_quality', label: 'nav.factor_quality', path: '/factor-quality' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'factor_risk', label: 'nav.factor_risk', path: '/risk' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'performance', label: 'nav.performance', path: '/performance' } // 移除 requiresAuth，由路由守卫处理
    ]
  },
  {
    key: 'intelligent_analysis',
    label: 'layer.intelligent_analysis',
    items: [
      { key: 'ml_discovery', label: 'nav.ml_discovery', path: '/ml-discovery' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'factor_selection', label: 'nav.factor_selection', path: '/factor-selection' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'adaptive_model', label: 'nav.adaptive_model', path: '/adaptive-model' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'intelligent_discovery', label: 'nav.intelligent_discovery', path: '/intelligent-discovery' } // 移除 requiresAuth，由路由守卫处理
    ]
  },
  {
    key: 'strategy_execution',
    label: 'layer.strategy_execution',
    items: [
      { key: 'strategy', label: 'nav.strategy', path: '/strategy-management' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'factor_signal', label: 'nav.factor_signal', path: '/factor-signal' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'factor_portfolio_strategy', label: 'nav.factor_portfolio_strategy', path: '/factor-portfolio-strategy' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'multi_factor_optimizer', label: 'nav.multi_factor_optimizer', path: '/multi-factor-optimizer' } // 移除 requiresAuth，由路由守卫处理
    ]
  },
  {
    key: 'risk_management',
    label: 'layer.risk_management',
    items: [
      { key: 'factor_correlation', label: 'nav.factor_correlation', path: '/factor-correlation' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'performance_attribution', label: 'nav.performance_attribution', path: '/performance-attribution' },
      { key: 'factor_risk_parity', label: 'nav.factor_risk_parity', path: '/factor-risk-parity' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'cross_market_arbitrage', label: 'nav.cross_market_arbitrage', path: '/cross-market-arbitrage' } // 移除 requiresAuth，由路由守卫处理
    ]
  },
  {
    key: 'system_support',
    label: 'layer.system_support',
    items: [
      { key: 'gpu_accelerator', label: 'nav.gpu_accelerator', path: '/gpu-acceleration' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'streaming', label: 'nav.streaming', path: '/streaming' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'multi_market', label: 'nav.multi_market', path: '/multi-market' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'errors', label: 'nav.errors', path: '/errors' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'factor_microstructure', label: 'nav.factor_microstructure', path: '/factor-microstructure' }, // 移除 requiresAuth，由路由守卫处理
      { key: 'factor_time_series_forecast', label: 'nav.factor_time_series_forecast', path: '/factor-time-series-forecast' } // 移除 requiresAuth，由路由守卫处理
    ]
  }
]

// 特殊页面（不在分层结构中）
export const specialPages = [
  { key: 'home', label: 'nav.home', path: '/' },
  { key: 'docs', label: 'nav.docs', path: '/docs' },
  { key: 'settings', label: 'nav.settings', path: '/settings' }
]