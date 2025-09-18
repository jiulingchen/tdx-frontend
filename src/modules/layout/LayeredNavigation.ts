import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18nStore } from '@/modules/user/i18n'
import { useAuthStore } from '@/modules/user/auth'
import { navigationStructure } from '@/config/navigation'

export function useLayeredNavigation() {
  const route = useRoute()
  const i18nStore = useI18nStore()
  const authStore = useAuthStore()

  const expandedLayers = ref<string[]>([])

  onMounted(() => {
    if (navigationStructure.length > 0) {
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
      market: '📊',
      cb: '📈',
      etf: '📊',
      toolbox: '🔧',
      model: '🔬',
      system: '⚙️',
      factor_database: '🗃️',
      factor_quality: '📊',
      factor_risk: '⚠️',
      performance: '📈',
      ml_discovery: '🤖',
      factor_selection: '🎯',
      adaptive_model: '🔄',
      intelligent_discovery: '🧠',
      strategy: '📋',
      factor_signal: '📡',
      factor_portfolio_strategy: '💼',
      multi_factor_optimizer: '⚡',
      factor_correlation: '🔗',
      performance_attribution: '📊',
      factor_risk_parity: '⚖️',
      cross_market_arbitrage: '💱',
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