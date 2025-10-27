import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import type { RealTimeQuoteProps, RealTimeQuoteData } from './types'
import { marketWsApi } from '@/modules/market/marketWsApi'
import type { Schemas } from '@/types/generated/api-types'
import http from '@/api/http'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

/**
 * 通用实时报价组合式函数（支持WebSocket和HTTP回退）
 */
export function useRealTimeQuoteWithWs(props: RealTimeQuoteProps) {
  const quoteData = ref<RealTimeQuoteData | null>(null)
  const loading = ref(false)
  const priceAnimationClass = ref('')
  let refreshTimer: ReturnType<typeof setInterval> | null = null
  const error = ref<string | null>(null)
  let previousPrice: number | null = null
  const isWebSocketMode = ref(true)
  let websocketService: any = null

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
      return `${(numValue / 100000000).toFixed(2)}亿`
    } else if (numValue >= 10000) {
      return `${(numValue / 10000).toFixed(2)}万`
    }
    return numValue.toString()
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

  // 获取报价数据（HTTP方式）
  const fetchQuoteHttp = async () => {
    if (!props.symbol || !props.market) {
      return
    }

    try {
      // 只有在没有数据时才显示loading，避免数据刷新时的闪烁
      if (!quoteData.value) {
        loading.value = true
      }
      
      // 如果提供了自定义获取数据函数，则使用它
      if (props.fetchData) {
        const data = await props.fetchData(props.symbol, props.market)
        // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
        if (quoteData.value) {
          Object.assign(quoteData.value, data)
        } else {
          quoteData.value = data
        }
        error.value = null
        // 关闭loading
        if (loading.value) {
          loading.value = false
        }
        return
      }
      
      // 使用HTTP API获取数据
      const response = await http.get('/api/market/quote', {
        params: { symbol: props.symbol, market: props.market }
      })
      
      const quote: Quote = response.data
      
      // 转换数据格式
      const convertedQuote: RealTimeQuoteData = {
        symbol: quote.symbol,
        name: quoteData.value?.name || props.quote?.name || '', // 保持原有名称
        market: quote.market,
        lastPrice: quote.last,
        change: quote.last - quote.pre_close,
        changePercent: quote.pre_close !== 0 
          ? ((quote.last - quote.pre_close) / quote.pre_close) * 100 
          : 0,
        volume: quote.volume,
        turnover: quote.amount,
        open: quote.open,
        high: quote.high,
        low: quote.low,
        prevClose: quote.pre_close,
        updateTime: quote.timestamp
      }
      
      // 触发动画效果
      if (previousPrice !== null && previousPrice !== convertedQuote.lastPrice) {
        priceAnimationClass.value = convertedQuote.lastPrice > previousPrice ? 'price-up' : 'price-down'
        // 清除动画类
        setTimeout(() => {
          priceAnimationClass.value = ''
        }, 300)
      }
      previousPrice = convertedQuote.lastPrice
      
      // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
      if (quoteData.value) {
        Object.assign(quoteData.value, convertedQuote)
      } else {
        quoteData.value = convertedQuote
      }
      error.value = null
    } catch (err: any) {
      error.value = err?.message || '获取报价失败'
    } finally {
      // 只有在显示了loading的情况下才需要关闭
      if (loading.value) {
        loading.value = false
      }
    }
  }

  // 获取报价数据（WebSocket方式）
  const fetchQuote = async () => {
    if (!props.symbol || !props.market) {
      return
    }

    try {
      // 只有在没有数据时才显示loading，避免数据刷新时的闪烁
      if (!quoteData.value) {
        loading.value = true
      }
      
      // 如果提供了自定义获取数据函数，则使用它
      if (props.fetchData) {
        const data = await props.fetchData(props.symbol, props.market)
        // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
        if (quoteData.value) {
          Object.assign(quoteData.value, data)
        } else {
          quoteData.value = data
        }
        error.value = null
        // 关闭loading
        if (loading.value) {
          loading.value = false
        }
        return
      }
      
      // 使用WebSocket API获取数据
      const response = await marketWsApi.getQuote(props.symbol, props.market as 'SH' | 'SZ')
      const quote: Quote = response.data
      
      // 转换数据格式
      const convertedQuote: RealTimeQuoteData = {
        symbol: quote.symbol,
        name: quoteData.value?.name || props.quote?.name || '', // 保持原有名称
        market: quote.market,
        lastPrice: quote.last,
        change: quote.last - quote.pre_close,
        changePercent: quote.pre_close !== 0 
          ? ((quote.last - quote.pre_close) / quote.pre_close) * 100 
          : 0,
        volume: quote.volume,
        turnover: quote.amount,
        open: quote.open,
        high: quote.high,
        low: quote.low,
        prevClose: quote.pre_close,
        updateTime: quote.timestamp
      }
      
      // 触发动画效果
      if (previousPrice !== null && previousPrice !== convertedQuote.lastPrice) {
        priceAnimationClass.value = convertedQuote.lastPrice > previousPrice ? 'price-up' : 'price-down'
        // 清除动画类
        setTimeout(() => {
          priceAnimationClass.value = ''
        }, 300)
      }
      previousPrice = convertedQuote.lastPrice
      
      // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
      if (quoteData.value) {
        Object.assign(quoteData.value, convertedQuote)
      } else {
        quoteData.value = convertedQuote
      }
      error.value = null
      isWebSocketMode.value = true  // 确保标记为WebSocket模式
    } catch (err: any) {
      // 如果是WebSocket错误，尝试回退到HTTP
      if (err?.message?.includes('回退到HTTP')) {
        isWebSocketMode.value = false
        await fetchQuoteHttp()
        return
      }
      
      error.value = err?.message || '获取报价失败'
    } finally {
      // 只有在显示了loading的情况下才需要关闭
      if (loading.value) {
        loading.value = false
      }
    }
  }

  // 订阅实时报价（WebSocket方式）
  const subscribeQuote = () => {
    if (!props.symbol || !props.market) {
      return
    }
    
    // 先获取初始数据，然后建立WebSocket连接
    fetchQuoteHttp().then(() => {
      try {
        // 先取消之前的订阅
        marketWsApi.unsubscribeQuote()
        
        // 建立WebSocket连接，持续接收数据更新
        // 这里已经通过上面的 if 检查确保了 props.symbol 和 props.market 不为 undefined
        websocketService = marketWsApi.subscribeQuote(props.symbol!, props.market as 'SH' | 'SZ', {
          onQuoteUpdate: (quote: Quote) => {
            console.log('WebSocket收到报价更新:', quote.symbol, quote.last)
            
            // 转换数据格式
            const convertedQuote: RealTimeQuoteData = {
              symbol: quote.symbol,
              name: quoteData.value?.name || props.quote?.name || '', // 保持原有名称
              market: quote.market,
              lastPrice: quote.last,
              change: quote.last - quote.pre_close,
              changePercent: quote.pre_close !== 0 
                ? ((quote.last - quote.pre_close) / quote.pre_close) * 100 
                : 0,
              volume: quote.volume,
              turnover: quote.amount,
              open: quote.open,
              high: quote.high,
              low: quote.low,
              prevClose: quote.pre_close,
              updateTime: quote.timestamp
            }
            
            // 触发动画效果
            if (previousPrice !== null && previousPrice !== convertedQuote.lastPrice) {
              priceAnimationClass.value = convertedQuote.lastPrice > previousPrice ? 'price-up' : 'price-down'
              // 清除动画类
              setTimeout(() => {
                priceAnimationClass.value = ''
              }, 300)
            }
            previousPrice = convertedQuote.lastPrice
            
            // 使用对象属性更新，而不是替换整个对象，确保无状态刷新
            if (quoteData.value) {
              Object.assign(quoteData.value, convertedQuote)
            } else {
              quoteData.value = convertedQuote
            }
            error.value = null
          },
          onError: (err: Error) => {
            console.error('WebSocket error:', err)
            // 如果是回退错误，切换到HTTP模式
            if (err && typeof err === 'object' && 'message' in err && 
                typeof err.message === 'string' && err.message.includes('回退到HTTP')) {
              isWebSocketMode.value = false
              // 确保启动自动刷新
              startAutoRefresh()
            } else {
              error.value = (err && typeof err === 'object' && 'message' in err && typeof err.message === 'string') 
                ? err.message 
                : 'WebSocket连接错误'
            }
          },
          onOpen: () => {
            console.log('WebSocket连接已建立，开始接收实时数据')
            error.value = null
            isWebSocketMode.value = true
          },
          onClose: () => {
            console.log('WebSocket连接已关闭')
            // 连接关闭时，切换到HTTP模式
            isWebSocketMode.value = false
            startAutoRefresh()
          }
        })
      } catch (err: any) {
        console.error('Subscription error:', err)
        error.value = err?.message || '订阅报价失败'
        // 订阅失败时，回退到HTTP模式
        isWebSocketMode.value = false
        startAutoRefresh()
      }
    }).catch((err) => {
      console.error('Initial fetch failed:', err)
      error.value = err?.message || '获取初始报价失败'
    })
  }

  // 开始自动刷新
  const startAutoRefresh = () => {
    // 如果在WebSocket模式下，不启动HTTP轮询
    if (isWebSocketMode.value) {
      return
    }
    
    // 清除现有的定时器
    if (refreshTimer) {
      clearInterval(refreshTimer)
      refreshTimer = null
    }
    
    // 启动新的定时器
    if (props.autoRefreshInterval && props.autoRefreshInterval > 0) {
      refreshTimer = setInterval(() => {
        fetchQuoteHttp()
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

  const refreshQuote = () => {
    if (isWebSocketMode.value) {
      fetchQuote()
    } else {
      fetchQuoteHttp()
    }
  }

  // 监听参数变化，重新获取数据
  watch(() => [props.symbol, props.market], () => {
    stopAutoRefresh()
    if (isWebSocketMode.value) {
      subscribeQuote()
    } else {
      fetchQuoteHttp()
      // 启动自动刷新
      startAutoRefresh()
    }
  }, { immediate: true })

  // 组件挂载时启动WebSocket订阅
  onMounted(() => {
    if (isWebSocketMode.value) {
      subscribeQuote()
    } else {
      fetchQuoteHttp()
      // 启动自动刷新
      startAutoRefresh()
    }
  })

  // 组件卸载时停止WebSocket订阅
  onUnmounted(() => {
    marketWsApi.unsubscribeQuote()
    stopAutoRefresh()
  })

  return {
    quoteData,
    loading,
    error,
    priceChangeClass,
    priceAnimationClass,
    formatNumber,
    formatChange,
    formatChangePercent,
    formatVolume,
    formatTurnover,
    formatUpdateTime,
    toggleAutoRefresh,
    refreshQuote,
    isWebSocketMode
  }
}