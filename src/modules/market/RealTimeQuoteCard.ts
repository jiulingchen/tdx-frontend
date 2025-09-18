import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import { useQuoteStore } from '@/modules/market/quoteStore'
import { useStockListStore } from '@/modules/market'
import type { Quote } from '@/modules/market'

interface RealTimeQuoteCardProps {
  symbol?: string
  market?: 'SH' | 'SZ'
  autoRefreshInterval?: number
  showRefreshControls?: boolean
}

const defaultProps = {
  symbol: '',
  market: 'SZ',
  autoRefreshInterval: 5000,
  showRefreshControls: true
}

const useRealTimeQuoteCard = (props: RealTimeQuoteCardProps) => {
  const marketStore = useQuoteStore()
  const stockListStore = useStockListStore()

  const loading = ref(false)
  const error = ref<string | null>(null)
  const autoRefresh = ref(true)
  const refreshTimer = ref<number | null>(null)
  const stockName = ref<string>('')
  const previousPrice = ref<number | null>(null)
  const priceAnimationClass = ref('')

  const quote = computed<Quote | undefined>(() => {
    if (!props.symbol) return undefined
    return marketStore.getQuote(props.symbol) ?? undefined
  })
  const displayName = computed(() => quote.value?.name || stockName.value)
  const priceChangeClass = computed(() => {
    if (!quote.value) return ''
    const change = quote.value.last - quote.value.pre_close
    return change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'
  })

  const fetchStockName = async () => {
    try {
      if (quote.value?.name) {
        stockName.value = quote.value.name
        return
      }
      const stockList = Array.isArray([]) ? [] : []
      const stock = stockList.find((item: any) => item?.symbol === props.symbol)
      if (stock) {
        stockName.value = (stock as any)?.name
      } else {
        const result = await stockListStore.fetchStockList(props.market)
        const updatedStockList = Array.isArray(result.items) ? result.items : []
        const updatedStock = updatedStockList.find((item: any) => item?.symbol === props.symbol)
        if (updatedStock) {
          stockName.value = updatedStock.name
        }
      }
    } catch (err) {
    }
  }

  const fetchQuote = async () => {
    if (!props.symbol || props.symbol.trim() === '') {
      return
    }
    
    try {
      loading.value = true
      error.value = null
      await marketStore.fetchQuote(props.symbol, props.market)
    } catch (err: any) {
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
    stopAutoRefresh()
    refreshTimer.value = setInterval(() => {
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

  watch(() => quote.value?.last, (newPrice, oldPrice) => {
    if (newPrice !== undefined && oldPrice !== undefined && newPrice !== oldPrice) {
      priceAnimationClass.value = ''
      setTimeout(() => {
        priceAnimationClass.value = newPrice > oldPrice ? 'price-up' : 'price-down'
      }, 0)
    }
  })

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

export default {
  useRealTimeQuoteCard,
  defaultProps
}

export type { RealTimeQuoteCardProps } 