import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import type { RealTimeQuoteProps, RealTimeQuoteData } from './types'
import { serviceRegistry, SERVICE_KEYS, type IMarketWsApiService, type IEtfWsApiService } from '@/core'
import { fetchEtfQuote } from './adapters/etfAdapter'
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
  // ETF WebSocket 实例（通过依赖注入获取，避免直接依赖）
  let etfQuoteWs: any = null
  let etfStopWatch: (() => void) | null = null // ETF watch清理函数
  
  // 延迟初始化ETF WebSocket（如果需要）
  const initEtfQuoteWs = async () => {
    if (props.isEtfMode && !etfQuoteWs) {
      // 动态导入useEtfQuoteWs，避免直接依赖
      const { useEtfQuoteWs } = await import('@/modules/etf/composables/useEtfQuoteWs')
      etfQuoteWs = useEtfQuoteWs({
        symbol: props.symbol || '',
        market: (props.market || 'SH') as 'SH' | 'SZ',
        enabled: false // 禁用自动连接，手动控制
      })
    }
  }

  // 如果传入了报价数据，直接使用（ETF模式下跳过，避免初始空值覆盖WS数据）
  if (props.quote && !props.isEtfMode) {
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
      loading.value = true
      
      // ETF 模式下不使用HTTP，避免覆盖WS实时数据
      if (props.isEtfMode) {
        return
      }

      // 如果提供了自定义获取数据函数，则使用它
      if (props.fetchData) {
        const data = await props.fetchData(props.symbol, props.market)
        quoteData.value = data
        error.value = null
        return
      }
      
      // 如果是ETF模式，使用ETF专用的HTTP接口
      if (props.isEtfMode) {
        const data = await fetchEtfQuote(props.symbol, props.market as 'SH' | 'SZ')
        quoteData.value = data
        error.value = null
        return
      }
      
      // 使用HTTP API获取数据
      const response = await http.get('/api/stock/quote', {
        params: { symbol: props.symbol, market: props.market }
      })
      
      const quote: Quote = response.data
      
      // 转换数据格式
      const convertedQuote: RealTimeQuoteData = {
        symbol: quote.symbol,
        name: quote.name || quoteData.value?.name || props.quote?.name || '', // 优先使用后端返回的名称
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
      
      quoteData.value = convertedQuote
      error.value = null
    } catch (err: any) {
      error.value = err?.message || '获取报价失败'
    } finally {
      loading.value = false
    }
  }

  // 获取报价数据（WebSocket方式）
  const fetchQuote = async () => {
    if (!props.symbol || !props.market) {
      return
    }

    try {
      loading.value = true
      
      // 如果提供了自定义获取数据函数，则使用它（非ETF模式）
      if (props.fetchData && !props.isEtfMode) {
        const data = await props.fetchData(props.symbol, props.market)
        quoteData.value = data
        error.value = null
        return
      }
      
      // 如果是ETF模式，使用ETF专用的WebSocket服务
      if (props.isEtfMode) {
        // 仅依赖WS，不做HTTP覆盖
        return
      }
      
      // 通过依赖注入获取Market WebSocket API服务，避免直接依赖
      const marketWsApi = serviceRegistry.get<IMarketWsApiService>(SERVICE_KEYS.MARKET_WS_API)
      if (!marketWsApi) {
        throw new Error('Market WebSocket API服务未注册')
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
      
      quoteData.value = convertedQuote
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
      loading.value = false
    }
  }

  // 订阅实时报价（WebSocket方式）
  const subscribeQuote = async () => {
    if (!props.symbol || !props.market) {
      return
    }
    
    // 如果是ETF模式，使用ETF专用的WebSocket服务
    if (props.isEtfMode) {
      // 检查参数有效性
      if (!props.symbol || !props.market) {
        error.value = '参数无效，无法建立WebSocket连接'
        loading.value = false
        return
      }
      
      // 确保 ETF WebSocket 实例已创建（通过动态导入，避免直接依赖）
      if (!etfQuoteWs) {
        const { useEtfQuoteWs } = await import('@/modules/etf/composables/useEtfQuoteWs')
        etfQuoteWs = useEtfQuoteWs({
          symbol: props.symbol,
          market: props.market as 'SH' | 'SZ',
          enabled: false // 禁用自动连接，手动控制
        })
      }
      
      // 先断开之前的连接，并等待一小段时间确保完全关闭
      if (etfQuoteWs) {
        etfQuoteWs.disconnect()
        // 等待旧连接完全关闭，避免在连接建立前关闭新连接
        await new Promise(resolve => setTimeout(resolve, 150))
        
        // 更新参数但不自动重新连接（autoReconnect = false）
        // 然后手动连接，确保连接时机正确
        etfQuoteWs.updateParams(props.symbol, props.market as 'SH' | 'SZ', undefined, false)
        
        // 手动连接WebSocket
        etfQuoteWs.connect()
      }
      
      // 设置为WebSocket模式
      isWebSocketMode.value = true
      loading.value = true
      
      // 先清理之前的watch
      if (etfStopWatch) {
        etfStopWatch()
        etfStopWatch = null
      }
      
      // 监听ETF报价更新
      etfStopWatch = watch(() => etfQuoteWs.quoteData.value, (newQuote) => {
        if (newQuote) {
          // 检查是否有有效数据（至少要有symbol）
          if (!(newQuote as any).symbol) {
            return
          }
          // 创建一个新的对象而不是修改现有对象，确保字段名正确
          const lastPrice = (newQuote as any).lastPrice ?? (newQuote as any).last ?? 0
          const prevClose = (newQuote as any).prevClose ?? (newQuote as any).pre_close ?? 0
          const turnover = (newQuote as any).turnover ?? (newQuote as any).amount ?? 0
          const updateTime = (newQuote as any).updateTime ?? (newQuote as any).timestamp ?? (newQuote as any).time ?? new Date().toISOString()
          const change = (newQuote as any).change ?? (typeof lastPrice === 'number' && typeof prevClose === 'number' ? (lastPrice - prevClose) : 0)
          const changePercent = (newQuote as any).changePercent ?? (typeof prevClose === 'number' && prevClose !== 0 && typeof lastPrice === 'number' ? ((lastPrice - prevClose) / prevClose) * 100 : 0)
          
          const newQuoteData: RealTimeQuoteData = {
            symbol: (newQuote as any).symbol || props.symbol || '',
            name: (newQuote as any).name || props.quote?.name || '',
            market: (newQuote as any).market || props.market || 'SH',
            lastPrice: typeof lastPrice === 'string' ? parseFloat(lastPrice) || 0 : (lastPrice || 0),
            open: typeof (newQuote as any).open === 'string' ? parseFloat((newQuote as any).open) || 0 : ((newQuote as any).open ?? 0),
            high: typeof (newQuote as any).high === 'string' ? parseFloat((newQuote as any).high) || 0 : ((newQuote as any).high ?? 0),
            low: typeof (newQuote as any).low === 'string' ? parseFloat((newQuote as any).low) || 0 : ((newQuote as any).low ?? 0),
            prevClose: typeof prevClose === 'string' ? parseFloat(prevClose) || 0 : (prevClose || 0),
            volume: typeof (newQuote as any).volume === 'string' ? parseFloat((newQuote as any).volume) || 0 : ((newQuote as any).volume ?? 0),
            turnover: typeof turnover === 'string' ? parseFloat(turnover) || 0 : (turnover || 0),
            change: typeof change === 'string' ? parseFloat(change) || 0 : (change || 0),
            changePercent: typeof changePercent === 'string' ? parseFloat(changePercent) || 0 : (changePercent || 0),
            updateTime
          }
          
          // 直接赋值，触发响应式更新
          quoteData.value = { ...newQuoteData }
          
          error.value = null
          loading.value = false
        }
      }, { immediate: true })
      
      return
    }
    
    // 先获取初始数据，然后建立WebSocket连接
    fetchQuoteHttp().then(() => {
      try {
        // 通过依赖注入获取Market WebSocket API服务，避免直接依赖
        const marketWsApi = serviceRegistry.get<IMarketWsApiService>(SERVICE_KEYS.MARKET_WS_API)
        if (!marketWsApi) {
          throw new Error('Market WebSocket API服务未注册')
        }
        // 先取消之前的订阅
        marketWsApi.unsubscribeQuote()
        
        // 建立WebSocket连接，持续接收数据更新
        // 这里已经通过上面的 if 检查确保了 props.symbol 和 props.market 不为 undefined
        marketWsApi.subscribeQuote(props.symbol!, props.market as 'SH' | 'SZ', {
          onQuoteUpdate: (quote: Quote) => {
            
            // 转换数据格式
            const convertedQuote: RealTimeQuoteData = {
              symbol: quote.symbol,
              name: quote.name || quoteData.value?.name || props.quote?.name || '', // 优先使用后端返回的名称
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
            
            quoteData.value = convertedQuote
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
            error.value = null
            isWebSocketMode.value = true
          },
          onClose: () => {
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
    if (isWebSocketMode.value && !props.isEtfMode) {
      fetchQuote()
    } else if (props.isEtfMode && etfQuoteWs) {
      // ETF模式下重新连接WebSocket
      etfQuoteWs.retry()
    } else {
      fetchQuoteHttp()
    }
  }

  // 监听参数变化，重新获取数据
  watch(() => [props.symbol, props.market], () => {
    stopAutoRefresh()
    if (props.isEtfMode) {
      subscribeQuote()
    } else if (isWebSocketMode.value) {
      subscribeQuote()
    } else {
      fetchQuoteHttp()
      // 启动自动刷新
      startAutoRefresh()
    }
  }, { immediate: true })

  // 组件挂载时启动WebSocket订阅
  onMounted(() => {
    if (props.isEtfMode) {
      subscribeQuote()
    } else if (isWebSocketMode.value) {
      subscribeQuote()
    } else {
      fetchQuoteHttp()
      // 启动自动刷新
      startAutoRefresh()
    }
  })

  // 组件卸载时停止WebSocket订阅
  onUnmounted(() => {
    if (props.isEtfMode) {
      if (etfStopWatch) {
        etfStopWatch()
        etfStopWatch = null
      }
      if (etfQuoteWs) {
        etfQuoteWs.disconnect()
      }
    } else {
      // 通过依赖注入获取Market WebSocket API服务，避免直接依赖
      const marketWsApi = serviceRegistry.get<IMarketWsApiService>(SERVICE_KEYS.MARKET_WS_API)
      if (marketWsApi) {
        marketWsApi.unsubscribeQuote()
      }
    }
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