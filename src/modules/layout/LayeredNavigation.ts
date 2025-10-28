import {onMounted, ref} from 'vue'
import {useRoute} from 'vue-router'
import {useI18nStore} from '@/modules/user/i18n'
import {useAuthStore} from '@/modules/user/auth'
import {navigationStructure} from '@/config/navigation'

export function useLayeredNavigation(): {
  route: any
  i18nStore: any
  authStore: any
  expandedLayers: any
  navigationStructure: any
  toggleLayer: (layerKey: string) => void
  getItemIcon: (key: string) => string
} {
  const route = useRoute()
  const i18nStore = useI18nStore()
  const authStore = useAuthStore()

  const expandedLayers = ref<string[]>([])

  // 默认展开第一层
  onMounted(() => {
    if (navigationStructure.length > 0 && navigationStructure[0]) {
      expandedLayers.value = [navigationStructure[0].key]
    }
  })

  const toggleLayer = (layerKey: string) => {
    const index = expandedLayers.value.indexOf(layerKey)
    if (index > -1) {
      expandedLayers.value.splice(index, 1)
    } else {
      expandedLayers.value.push(layerKey)
    }
  }

  const getItemIcon = (key: string): string => {
    const iconMap: Record<string, string> = {
      // 数据服务层
      market: '📊',
      cb: '📈',
      etf: '📊',
      toolbox: '🔧',
      model: '🔬',
      system: '⚙️',

      // 因子计算层
      factor_database: '🗃️',
      factor_quality: '📊',
      factor_risk: '⚠️',
      performance: '📈',

      // 智能分析层
      ml_discovery: '🤖',
      factor_selection: '🎯',
      adaptive_model: '🔄',
      intelligent_discovery: '🧠',

      // 策略执行层
      strategy: '📋',
      factor_signal: '📡',
      factor_portfolio_strategy: '💼',
      multi_factor_optimizer: '⚡',

      // 风险管理层
      factor_correlation: '🔗',
      performance_attribution: '📊',
      factor_risk_parity: '⚖️',
      cross_market_arbitrage: '💱',

      // 系统支撑层
      gpu_accelerator: '🚀',
      streaming: '💫',
      multi_market: '🌍',
      errors: '🔍',
      factor_microstructure: '🔬',
      factor_time_series_forecast: '📈'
    }

    return iconMap[key] || '📄'
  }

  return {
    route,
    i18nStore,
    authStore,
    expandedLayers,
    navigationStructure,
    toggleLayer,
    getItemIcon
  }
}