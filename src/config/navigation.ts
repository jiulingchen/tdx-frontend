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
      { key: 'model', label: 'nav.model', path: '/model', requiresAuth: true },
      { key: 'system', label: 'nav.system', path: '/system', requiresAuth: true }
    ]
  },
  {
    key: 'factor_calculation',
    label: 'layer.factor_calculation',
    items: [
      { key: 'factor_database', label: 'nav.factor_database', path: '/factor-database', requiresAuth: true },
      { key: 'factor_quality', label: 'nav.factor_quality', path: '/factor-quality', requiresAuth: true },
      { key: 'factor_risk', label: 'nav.factor_risk', path: '/risk', requiresAuth: true },
      { key: 'performance', label: 'nav.performance', path: '/performance', requiresAuth: true }
    ]
  },
  {
    key: 'intelligent_analysis',
    label: 'layer.intelligent_analysis',
    items: [
      { key: 'ml_discovery', label: 'nav.ml_discovery', path: '/ml-discovery', requiresAuth: true },
      { key: 'factor_selection', label: 'nav.factor_selection', path: '/factor-selection', requiresAuth: true },
      { key: 'adaptive_model', label: 'nav.adaptive_model', path: '/adaptive-model', requiresAuth: true },
      { key: 'intelligent_discovery', label: 'nav.intelligent_discovery', path: '/intelligent-discovery', requiresAuth: true }
    ]
  },
  {
    key: 'strategy_execution',
    label: 'layer.strategy_execution',
    items: [
      { key: 'strategy', label: 'nav.strategy', path: '/strategy-list', requiresAuth: true },
      { key: 'factor_signal', label: 'nav.factor_signal', path: '/factor-signal', requiresAuth: true },
      { key: 'factor_portfolio_strategy', label: 'nav.factor_portfolio_strategy', path: '/factor-portfolio-strategy', requiresAuth: true },
      { key: 'multi_factor_optimizer', label: 'nav.multi_factor_optimizer', path: '/multi-factor-optimizer', requiresAuth: true }
    ]
  },
  {
    key: 'risk_management',
    label: 'layer.risk_management',
    items: [
      { key: 'factor_correlation', label: 'nav.factor_correlation', path: '/factor-correlation', requiresAuth: true },
      { key: 'performance_attribution', label: 'nav.performance_attribution', path: '/performance-attribution', requiresAuth: true },
      { key: 'factor_risk_parity', label: 'nav.factor_risk_parity', path: '/factor-risk-parity', requiresAuth: true },
      { key: 'cross_market_arbitrage', label: 'nav.cross_market_arbitrage', path: '/cross-market-arbitrage', requiresAuth: true }
    ]
  },
  {
    key: 'system_support',
    label: 'layer.system_support',
    items: [
      { key: 'gpu_accelerator', label: 'nav.gpu_accelerator', path: '/monitor/gpu', requiresAuth: true },
      { key: 'streaming', label: 'nav.streaming', path: '/streaming', requiresAuth: true },
      { key: 'multi_market', label: 'nav.multi_market', path: '/multi-market', requiresAuth: true },
      { key: 'errors', label: 'nav.errors', path: '/errors', requiresAuth: true },
      { key: 'factor_microstructure', label: 'nav.factor_microstructure', path: '/factor-microstructure', requiresAuth: true },
      { key: 'factor_time_series_forecast', label: 'nav.factor_time_series_forecast', path: '/factor-time-series-forecast', requiresAuth: true }
    ]
  }
]

// 特殊页面（不在分层结构中）
export const specialPages = [
  { key: 'home', label: 'nav.home', path: '/' },
  { key: 'docs', label: 'nav.docs', path: '/docs' },
  { key: 'settings', label: 'nav.settings', path: '/settings' }
]