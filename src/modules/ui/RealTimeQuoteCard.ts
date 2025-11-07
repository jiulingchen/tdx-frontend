import {computed, onMounted, onUnmounted, ref, watch} from 'vue'
import {serviceRegistry, SERVICE_KEYS, type IStockQuoteApiService, type IStockListStore} from '@/core'
import type {Quote} from '@/modules/market/stockListStore'

// 定义Props接口
interface RealTimeQuoteCardProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  autoRefreshInterval?: number
  showRefreshControls?: boolean
}

// 定义默认props
const defaultProps = {
  symbol: '',
  market: 'SZ',
  autoRefreshInterval: 5000,
  showRefreshControls: true
}

// 定义组合式函数
const useRealTimeQuoteCard = (props: RealTimeQuoteCardProps) => {
  // 通过依赖注入获取服务，避免直接依赖
  // 注意：RealTimeQuoteCard需要直接访问store，所以这里使用动态导入
  const marketStore = ref<any>(null)
  const stockListStore = ref<any>(null)
  
  // 初始化 stores（通过动态导入，避免直接依赖）
  onMounted(async () => {
    const [quoteStoreModule, stockListStoreModule] = await Promise.all([
      import('@/modules/market/quoteStore').catch(() => null),
      import('@/modules/market/stockListStore').catch(() => null)
    ])
    
    if (quoteStoreModule?.useQuoteStore) {
      marketStore.value = quoteStoreModule.useQuoteStore()
    }
    
    if (stockListStoreModule?.useStockListStore) {
      stockListStore.value = stockListStoreModule.useStockListStore()
    }
  })

  // 响应式状态
  const loading = ref(false)
  const error = ref<string | null>(null)
  const autoRefresh = ref(true)
  const refreshTimer = ref<number | null>(null)
  const stockName = ref<string>('')
  const previousPrice = ref<number | null>(null)
  const priceAnimationClass = ref('')

  // 计算属性
  const quote = computed<Quote | undefined>(() => {
    if (!props.symbol || !marketStore.value) return undefined
    return marketStore.value.getQuote(props.symbol) ?? undefined
  })
  const displayName = computed(() => quote.value?.name || stockName.value)
  const priceChangeClass = computed(() => {
    if (!quote.value) return ''
    const change = quote.value.last - quote.value.pre_close
    return change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'
  })

  // 方法
  const fetchStockName = async () => {
    try {
      if (quote.value?.name) {
        stockName.value = quote.value.name
        return
      }

      // 确保stockListStore.stockList是数组
      if (!stockListStore.value) return
      const stockList = Array.isArray(stockListStore.value.stockList) ? stockListStore.value.stockList : []
      const stock = stockList.find(item => item?.symbol === props.symbol)
      if (stock) {
        stockName.value = stock.name
      } else {
        // 如果本地没有找到，尝试从API获取
        const result = await stockListStore.value.fetchStockList(props.market)
        const updatedStockList = Array.isArray(result.items) ? result.items : []
        const updatedStock = updatedStockList.find(item => item?.symbol === props.symbol)
        if (updatedStock) {
          stockName.value = updatedStock.name
        }
      }
    } catch (err) {
      // 静默处理获取股票名称失败的情况
    }
  }

  const fetchQuote = async () => {
    // 如果没有symbol，不执行请求
    if (!props.symbol || props.symbol.trim() === '') {
      return
    }

    try {
      loading.value = true
      error.value = null
      if (marketStore.value) {
        await marketStore.value.fetchQuote(props.symbol, props.market)
      }
    } catch (err: any) {
      // 检查是否是取消错误，如果是则不显示错误信息
      if (err?.name === 'CanceledError' || err?.code === 'ERR_CANCELED') {
        return
      }
      error.value = err.message || '获取报价失败'
    } finally {
      loading.value = false
    }
  }

  const refreshQuote = () => {
    fetchQuote()
  }

  const toggleAutoRefresh = (enabled: boolean) => {
    if (enabled) {
      startAutoRefresh()
    } else {
      stopAutoRefresh()
    }
  }

  const startAutoRefresh = () => {
    stopAutoRefresh() // 先清除已有的定时器
    refreshTimer.value = setInterval(() => {
      // 保存当前价格用于动画
      if (quote.value) {
        previousPrice.value = quote.value.last
      }
      fetchQuote()
    }, props.autoRefreshInterval) as unknown as number
  }

  const stopAutoRefresh = () => {
    if (refreshTimer.value) {
      clearInterval(refreshTimer.value)
      refreshTimer.value = null
    }
  }

  const formatPrice = (price: number): string => {
    return price.toFixed(2)
  }

  const formatChange = (change: number): string => {
    const sign = change >= 0 ? '+' : ''
    return `${sign}${change.toFixed(2)}`
  }

  const formatChangePercent = (current: number, previous: number): string => {
    if (previous === 0) return '0.00%'
    const changePercent = ((current - previous) / previous) * 100
    const sign = changePercent >= 0 ? '+' : ''
    return `${sign}${changePercent.toFixed(2)}%`
  }

  const formatVolume = (volume: number): string => {
    if (volume >= 100000000) {
      return `${(volume / 100000000).toFixed(2)}亿`
    } else if (volume >= 10000) {
      return `${(volume / 10000).toFixed(2)}万`
    }
    return volume.toString()
  }

  const formatAmount = (amount: number): string => {
    if (amount >= 100000000) {
      return `${(amount / 100000000).toFixed(2)}亿`
    } else if (amount >= 10000) {
      return `${(amount / 10000).toFixed(2)}万`
    }
    return amount.toFixed(2)
  }

  const formatTimestamp = (timestamp: string): string => {
    return new Date(timestamp).toLocaleString('zh-CN')
  }

  // 监听价格变化，触发动画
  watch(() => quote.value?.last, (newPrice, oldPrice) => {
    if (newPrice !== undefined && oldPrice !== undefined && newPrice !== oldPrice) {
      // 清除之前的动画类
      priceAnimationClass.value = ''

      // 触发重新渲染以应用动画
      setTimeout(() => {
        priceAnimationClass.value = newPrice > oldPrice ? 'price-up' : 'price-down'
      }, 0)
    }
  })

  // 生命周期
  onMounted(() => {
    if (props.symbol) {
      fetchStockName()
      fetchQuote()
      if (autoRefresh.value) {
        startAutoRefresh()
      }
    }
  })

  onUnmounted(() => {
    stopAutoRefresh()
  })

  // 监听器
  watch(() => props.symbol, (newSymbol, oldSymbol) => {
    if (newSymbol !== oldSymbol) {
      fetchStockName()
      fetchQuote()
    }
  })

  return {
    loading,
    error,
    autoRefresh,
    refreshTimer,
    stockName,
    quote,
    displayName,
    priceChangeClass,
    priceAnimationClass,
    fetchStockName,
    fetchQuote,
    refreshQuote,
    toggleAutoRefresh,
    startAutoRefresh,
    stopAutoRefresh,
    formatPrice,
    formatChange,
    formatChangePercent,
    formatVolume,
    formatAmount,
    formatTimestamp
  }
}

// 默认导出组合式函数和默认props
export default {
  useRealTimeQuoteCard,
  defaultProps
}

// 同时导出Props接口供需要的地方使用
export type { RealTimeQuoteCardProps }
