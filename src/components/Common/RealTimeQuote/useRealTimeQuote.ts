import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import type { RealTimeQuoteProps, RealTimeQuoteData } from './types'

/**
 * 通用实时报价组合式函数
 */
export function useRealTimeQuote(props: RealTimeQuoteProps) {
  const quoteData = ref<RealTimeQuoteData | null>(null)
  const loading = ref(false)
  const priceAnimationClass = ref('')
  let refreshTimer: ReturnType<typeof setInterval> | null = null
  const error = ref<string | null>(null)
  const autoRefresh = ref(true)

  // 如果传入了报价数据，直接使用
  if (props.quote) {
    quoteData.value = props.quote
  }

  // 计算价格变化类
  const priceChangeClass = computed(() => {
    if (!quoteData.value) return 'neutral'
    const change = quoteData.value.change
    return change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'
  })

  // 格式化数字
  const formatNumber = (value: number | undefined, decimals: number, defaultValue: string = '--'): string => {
    // 确保值是数字类型
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (numValue === undefined || numValue === null || isNaN(numValue)) return defaultValue
    return numValue.toFixed(decimals)
  }

  // 格式化涨跌额
  const formatChange = (change: number | undefined): string => {
    // 确保值是数字类型
    const numValue = typeof change === 'string' ? parseFloat(change) : change;
    if (numValue === undefined || numValue === null || isNaN(numValue)) return '--'
    const sign = numValue > 0 ? '+' : ''
    return `${sign}${numValue.toFixed(props.priceDecimals)}`
  }

  // 格式化涨跌幅
  const formatChangePercent = (changePercent: number | undefined): string => {
    // 确保值是数字类型
    const numValue = typeof changePercent === 'string' ? parseFloat(changePercent) : changePercent;
    if (numValue === undefined || numValue === null || isNaN(numValue)) return '--'
    const sign = numValue > 0 ? '+' : ''
    return `${sign}${numValue.toFixed(2)}%`
  }

  // 格式化成交量
  const formatVolume = (volume: number | undefined): string => {
    // 确保值是数字类型
    const numValue = typeof volume === 'string' ? parseFloat(volume) : volume;
    if (numValue === undefined || numValue === null || isNaN(numValue)) return '--'
    if (numValue >= 100000000) {
      return `${(numValue / 100000000).toFixed(2)}亿`
    } else if (numValue >= 10000) {
      return `${(numValue / 10000).toFixed(2)}万`
    }
    return numValue.toString()
  }

  // 格式化成交额
  const formatTurnover = (turnover: number | undefined): string => {
    // 确保值是数字类型
    const numValue = typeof turnover === 'string' ? parseFloat(turnover) : turnover;
    if (numValue === undefined || numValue === null || isNaN(numValue)) return '--'
    if (numValue >= 100000000) {
      return `${(numValue / 100000000).toFixed(3)}亿`
    } else if (numValue >= 10000) {
      return `${(numValue / 10000).toFixed(3)}万`
    }
    return numValue.toFixed(3)
  }

  // 格式化更新时间
  const formatUpdateTime = (timeString: string | undefined): string => {
    if (!timeString) return '--'
    
    try {
      // 创建日期对象
      const date = new Date(timeString)
      
      // 检查日期是否有效
      if (isNaN(date.getTime())) {
        // 如果是无效日期，尝试直接解析字符串
        const match = timeString.match(/^\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}/)
        if (match) {
          const parts = match[0].split(/[-T:\s]/)
          if (parts.length >= 6) {
            return `${parts[0]}/${parts[1]}/${parts[2]} ${parts[3]}:${parts[4]}:${parts[5]}`
          }
        }
        return timeString
      }
      
      // 格式化为 YYYY/MM/DD hh:mm:ss
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      
      return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`
    } catch (error) {
      // 出现错误时返回原始字符串
      return timeString
    }
  }

  // 获取报价数据
  const fetchQuote = async () => {
    if (!props.symbol || !props.market) {
      return
    }

    try {
      loading.value = true
      
      // 如果提供了自定义获取数据函数，则使用它
      if (props.fetchData) {
        const data = await props.fetchData(props.symbol, props.market)
        quoteData.value = data
        error.value = null
        return
      }
      
      // 默认情况下，这里应该抛出错误，因为需要具体的实现
      throw new Error('未提供获取数据的函数')
    } catch (err: any) {
      error.value = err?.message || '获取报价失败'
    } finally {
      loading.value = false
    }
  }

  const refreshQuote = () => {
    fetchQuote()
  }

  // 开始自动刷新
  const startAutoRefresh = () => {
    if (props.autoRefreshInterval && props.autoRefreshInterval > 0) {
      refreshTimer = setInterval(() => {
        fetchQuote()
      }, props.autoRefreshInterval)
    }
  }

  // 停止自动刷新
  const stopAutoRefresh = () => {
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
  }

  const toggleAutoRefresh = (enabled: boolean) => {
    if (enabled) {
      startAutoRefresh()
    } else {
      stopAutoRefresh()
    }
  }

  // 监听参数变化，重新获取数据
  watch(() => [props.symbol, props.market], () => {
    stopAutoRefresh()
    fetchQuote()
    if (autoRefresh.value) {
      startAutoRefresh()
    }
  }, { immediate: true })

  // 组件挂载时启动自动刷新
  onMounted(() => {
    if (autoRefresh.value) {
      startAutoRefresh()
    }
  })

  // 组件卸载时停止自动刷新
  onUnmounted(() => {
    stopAutoRefresh()
  })

  return {
    quoteData,
    loading,
    error,
    autoRefresh,
    priceChangeClass,
    priceAnimationClass,
    refreshQuote,
    toggleAutoRefresh,
    formatNumber,
    formatChange,
    formatChangePercent,
    formatVolume,
    formatTurnover,
    formatUpdateTime
  }
}