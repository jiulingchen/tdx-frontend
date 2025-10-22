import { ref, computed } from 'vue'
import { CbApiService } from './cbApiService'

// 定义可转债市场概览数据接口
export interface CbMarketOverview {
  totalCount: number
  avgConversionPremium: number
  avgBondYield: number
  shCount?: number
  szCount?: number
  shPercentage?: number
  totalChange?: number
  premiumChange?: number
  yieldChange?: number
  topGainers: Array<{
    symbol: string
    name: string
    changePercent: number
  }>
  topLosers: Array<{
    symbol: string
    name: string
    changePercent: number
  }>
}

export function useCbMarketOverview() {
  // 响应式状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  const overview = ref<CbMarketOverview | null>(null)

  // 计算属性
  const hasData = computed(() => !!overview.value)

  // 方法
  const fetchOverview = async () => {
    loading.value = true
    error.value = null

    try {
      const response = await CbApiService.getMarketOverview()
      
      if (response.success && response.data) {
        overview.value = response.data as CbMarketOverview
        
        // 计算市场分布百分比
        if (overview.value.shCount && overview.value.szCount) {
          const total = overview.value.shCount + overview.value.szCount
          overview.value.shPercentage = Math.round((overview.value.shCount / total) * 100)
        }
      } else {
        throw new Error(response.message || '获取可转债市场概览数据失败')
      }
    } catch (err: any) {
      error.value = err?.message || '获取可转债市场概览数据失败'
      console.error('[useCbMarketOverview] 获取数据失败:', err)
    } finally {
      loading.value = false
    }
  }

  const refresh = () => {
    fetchOverview()
  }

  return {
    // 响应式状态
    loading,
    error,
    overview,
    hasData,

    // 方法
    fetchOverview,
    refresh
  }
}