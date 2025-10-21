import { ref, computed } from 'vue'
import type { MarketOverviewData } from './MarketOverview.types'

/**
 * 通用市场概览组合式函数
 * @param initialData 初始数据
 */
export function useMarketOverview<T extends MarketOverviewData>(initialData?: T) {
  // 响应式状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  const data = ref<T | null>(initialData || null)

  // 计算属性
  const hasData = computed(() => !!data.value)

  // 方法
  const setData = (newData: T) => {
    data.value = newData
  }

  const setLoading = (isLoading: boolean) => {
    loading.value = isLoading
  }

  const setError = (errorMessage: string | null) => {
    error.value = errorMessage
  }

  const clearError = () => {
    error.value = null
  }

  const refresh = () => {
    // 触发刷新事件，具体实现由调用者决定
    console.log('[useMarketOverview] 请求刷新数据')
  }

  // 格式化工具函数
  const formatNumber = (value: number, precision = 2): string => {
    if (value >= 100000000) {
      return `${(value / 100000000).toFixed(precision)}亿`
    } else if (value >= 10000) {
      return `${(value / 10000).toFixed(precision)}万`
    }
    return value.toString()
  }

  const formatPercentage = (value: number, precision = 2): string => {
    return `${value.toFixed(precision)}%`
  }

  return {
    // 响应式状态
    loading: loading,
    error: error,
    data: data,
    hasData: hasData,

    // 方法
    setData,
    setLoading,
    setError,
    clearError,
    refresh,

    // 工具函数
    formatNumber,
    formatPercentage
  }
}