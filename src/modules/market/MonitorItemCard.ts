import { ref, onMounted, onUnmounted, watch, computed } from 'vue'
import { useQuoteStore } from './quoteStore'
import type { Quote } from './market'
import { requestManager } from '../../utils/requestManager'

export interface MonitorItemCardProps {
  symbol: string
  market: 'SH' | 'SZ'
  autoRefreshInterval?: number
}

export const useMonitorItemCard = (props: MonitorItemCardProps) => {
  const marketStore = useQuoteStore()
  
  // 组件唯一标识
  const componentId = `${props.symbol}-${props.market}-${Date.now()}`
  
  // 响应式状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  const quote = ref<Quote | null>(null)
  const displayName = ref<string>('')

  // 价格变化类名计算
  const priceChangeClass = computed(() => {
    if (!quote.value) return 'neutral'
    const change = quote.value.last - quote.value.pre_close
    if (change > 0) return 'positive'
    if (change < 0) return 'negative'
    return 'neutral'
  })

  // 获取股票名称
  const fetchStockName = async () => {
    try {
      // 首先检查quote中是否已经有名称
      if (quote.value?.name) {
        displayName.value = quote.value.name
        return
      }
      
      // 然后尝试从store中查找股票名称
      const stockList = marketStore.stockList
      let stock = stockList.find(s => s.symbol === props.symbol && s.market === props.market)
      
      if (stock && stock.name) {
        displayName.value = stock.name
      } else {
        // 如果store中没有或名称为空，直接调用API获取
        const result = await marketStore.fetchStockList(props.market)
        stock = result.items.find(s => s.symbol === props.symbol)
        displayName.value = stock?.name || props.symbol
      }
    } catch (err: any) {
      // 忽略所有错误，包括取消错误，这是正常现象
      // 只有在当前没有显示名称时才设置为symbol
      if (!displayName.value) {
        displayName.value = props.symbol
      }
      // console.warn('获取股票名称失败:', err)
    }
  }

  // 获取行情数据
  const fetchQuote = async () => {
    if (!props.symbol) return
    
    loading.value = true
    error.value = null
    
    try {
      const data = await marketStore.fetchQuote(props.symbol, props.market)
      quote.value = data
      
      // 如果行情数据中有股票名称，更新显示名称
      if (data.name && data.name !== displayName.value) {
        displayName.value = data.name
      }
    } catch (err: any) {
      // 忽略所有错误，包括取消错误，这是正常现象
      // 不设置错误状态，保持静默处理
    } finally {
      loading.value = false
    }
  }

  // 刷新数据
  const refreshQuote = async () => {
    await fetchQuote()
  }

  // 格式化函数
  const formatPrice = (price: number | undefined): string => {
    if (price === undefined || price === null) return '--'
    return price.toFixed(2)
  }

  const formatChange = (change: number | undefined): string => {
    if (change === undefined || change === null) return '--'
    const sign = change > 0 ? '+' : ''
    return `${sign}${change.toFixed(2)}`
  }

  const formatChangePercent = (current: number | undefined, previous: number | undefined): string => {
    if (current === undefined || previous === undefined || previous === 0) return '--'
    const percent = ((current - previous) / previous) * 100
    const sign = percent > 0 ? '+' : ''
    return `${sign}${percent.toFixed(2)}%`
  }

  const formatVolume = (volume: number | undefined): string => {
    if (volume === undefined || volume === null) return '--'
    if (volume >= 100000000) {
      return `${(volume / 100000000).toFixed(2)}亿`
    } else if (volume >= 10000) {
      return `${(volume / 10000).toFixed(2)}万`
    }
    return volume.toString()
  }

  const formatAmount = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return '--'
    if (amount >= 100000000) {
      return `${(amount / 100000000).toFixed(2)}亿`
    } else if (amount >= 10000) {
      return `${(amount / 10000).toFixed(2)}万`
    }
    // 对于小于10000的数值，也保留两位小数
    return amount.toFixed(2)
  }

  const formatTimestamp = (timestamp: string | undefined): string => {
    if (!timestamp) return '--'
    try {
      const date = new Date(timestamp)
      return date.toLocaleTimeString('zh-CN', { 
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    } catch {
      return timestamp
    }
  }

  // 自动刷新
  let refreshInterval: number | null = null
  
  const startAutoRefresh = () => {
    const interval = props.autoRefreshInterval ?? 10000
    if (interval > 0) {
      refreshInterval = window.setInterval(() => {
        fetchQuote()
      }, interval) as unknown as number
    }
  }
  
  const stopAutoRefresh = () => {
    if (refreshInterval) {
      clearInterval(refreshInterval)
      refreshInterval = null
    }
  }

  // 生命周期
  onMounted(() => {
    fetchStockName()
    fetchQuote()
    startAutoRefresh()
  })
  
  onUnmounted(() => {
    // 组件卸载时取消所有相关请求
    requestManager.cancelRequest(`quote:${props.symbol}:${props.market}`)
    requestManager.cancelRequest(`stock-list:${props.market || 'all'}:all`)
    
    // 停止自动刷新
    stopAutoRefresh()
  })

  // 监听属性变化
  watch(() => props.symbol, () => {
    fetchStockName()
    fetchQuote()
  })

  return {
    loading,
    error,
    quote,
    displayName,
    priceChangeClass,
    fetchStockName,
    fetchQuote,
    refreshQuote,
    formatPrice,
    formatChange,
    formatChangePercent,
    formatVolume,
    formatAmount,
    formatTimestamp
  }
}

export default {
  useMonitorItemCard
}