/**
 * 实时报价组合式函数（使用SSE）
 * 完全依赖SSE进行数据接收，不使用HTTP轮询
 */

import { ref, watch, onMounted, onUnmounted, computed } from 'vue'
import type { RealTimeQuoteProps } from './types'
import type { RealTimeQuoteData as SharedRealTimeQuoteData } from '@/core/types/shared'
import { serviceRegistry, SERVICE_KEYS, type IMarketWsApiService, type ICbWsApiService } from '@/core'
import type { Schemas } from '@/types/generated/api-types'
import type { ConvertibleBondQuote } from '@/modules/cb/types/cbTypes'
import http from '@/api/http'
// 直接同步导入 useEtfQuoteWs，因为 composable 必须在 setup 的同步上下文中调用才能注册生命周期钩子
// 虽然直接导入，但 composable 内部已经使用了依赖注入，所以不会造成强耦合
import { useEtfQuoteWs } from '@/modules/etf/composables/useEtfQuoteWs'
import { fetchCbQuote } from './adapters/cbAdapter'
import { fetchEtfQuote } from './adapters/etfAdapter'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

/**
 * 实时报价组合式函数（使用SSE）
 */
export function useRealTimeQuoteSse(props: RealTimeQuoteProps) {
  const quoteData = ref<SharedRealTimeQuoteData | null>(null)
  const loading = ref(false)
  const priceAnimationClass = ref('')
  const error = ref<string | null>(null)
  let previousPrice: number | null = null
  const isSseConnected = ref(false)
  
  // ETF WebSocket 实例（如果 isEtfMode，在 setup 顶层同步调用）
  let etfQuoteWs: any = null
  let etfStopWatch: (() => void) | null = null // ETF watch清理函数
  
  // 在 setup 的顶层同步初始化ETF WebSocket（如果需要）
  if (props.isEtfMode) {
    etfQuoteWs = useEtfQuoteWs({
      symbol: props.symbol || '',
      market: (props.market || 'SH') as 'SH' | 'SZ',
      enabled: false // 禁用自动连接，手动控制
    })
  }

  // 如果传入了报价数据，直接使用（ETF或CB模式下跳过，避免初始空值覆盖SSE数据）
  if (props.quote && !props.isEtfMode && !props.isCbMode) {
    quoteData.value = {
      symbol: props.quote.symbol || '',
      name: props.quote.name || '',
      market: (props.quote.market === 'SH' || props.quote.market === 'SZ') ? props.quote.market : 'SH',
      lastPrice: props.quote.lastPrice || 0,
      change: props.quote.change || 0,
      changePercent: props.quote.changePercent || 0,
      volume: props.quote.volume || 0,
      turnover: props.quote.turnover || 0,
      open: props.quote.open || 0,
      high: props.quote.high || 0,
      low: props.quote.low || 0,
      prevClose: props.quote.prevClose || 0,
      updateTime: props.quote.updateTime || new Date().toISOString()
    }
  }

  // 计算价格变化类
  const priceChangeClass = computed(() => {
    if (!quoteData.value) return 'neutral'
    const change = quoteData.value.change
    return change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral'
  })

  // 格式化数字
  const formatNumber = (value: number | undefined, decimals: number, defaultValue: string = '--'): string => {
    const numValue = typeof value === 'string' ? parseFloat(value) : value
    if (numValue === undefined || numValue === null || isNaN(numValue)) return defaultValue
    return numValue.toFixed(decimals)
  }

  // 格式化涨跌额
  const formatChange = (change: number | undefined): string => {
    const numValue = typeof change === 'string' ? parseFloat(change) : change
    if (numValue === undefined || numValue === null || isNaN(numValue)) return '--'
    const sign = numValue > 0 ? '+' : ''
    return `${sign}${numValue.toFixed(props.priceDecimals)}`
  }

  // 格式化涨跌幅
  const formatChangePercent = (changePercent: number | undefined): string => {
    const numValue = typeof changePercent === 'string' ? parseFloat(changePercent) : changePercent
    if (numValue === undefined || numValue === null || isNaN(numValue)) return '--'
    const sign = numValue > 0 ? '+' : ''
    return `${sign}${numValue.toFixed(2)}%`
  }

  // 格式化成交量
  const formatVolume = (volume: number | undefined): string => {
    const numValue = typeof volume === 'string' ? parseFloat(volume) : volume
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
    const numValue = typeof turnover === 'string' ? parseFloat(turnover) : turnover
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
      const date = new Date(timeString)
      if (isNaN(date.getTime())) {
        const match = timeString.match(/^\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}/)
        if (match) {
          const parts = match[0].split(/[-T:\s]/)
          if (parts.length >= 6) {
            return `${parts[0]}/${parts[1]}/${parts[2]} ${parts[3]}:${parts[4]}:${parts[5]}`
          }
        }
        return timeString
      }
      
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      const hours = String(date.getHours()).padStart(2, '0')
      const minutes = String(date.getMinutes()).padStart(2, '0')
      const seconds = String(date.getSeconds()).padStart(2, '0')
      
      return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`
    } catch (error) {
      return timeString
    }
  }

  // 获取初始报价数据（仅用于首次加载，后续通过SSE更新）
  const fetchInitialQuote = async () => {
    if (!props.symbol || !props.market) {
      return
    }

    try {
      loading.value = true
      
      // ETF模式使用ETF专用接口
      if (props.isEtfMode) {
        if (props.fetchData) {
          const data = await props.fetchData(props.symbol, props.market)
          quoteData.value = {
            symbol: data.symbol || '',
            name: data.name || '',
            market: (data.market === 'SH' || data.market === 'SZ') ? data.market : 'SH',
            lastPrice: data.lastPrice || 0,
            change: data.change || 0,
            changePercent: data.changePercent || 0,
            volume: data.volume || 0,
            turnover: data.turnover || 0,
            open: data.open || 0,
            high: data.high || 0,
            low: data.low || 0,
            prevClose: data.prevClose || 0,
            updateTime: data.updateTime || new Date().toISOString()
          }
          error.value = null
          return
        }
        
        if (fetchEtfQuote) {
          const data = await fetchEtfQuote(props.symbol, props.market as 'SH' | 'SZ')
          if (data) {
            quoteData.value = {
              symbol: data.symbol || '',
              name: data.name || '',
              market: (data.market === 'SH' || data.market === 'SZ') ? data.market : 'SH',
              lastPrice: data.lastPrice || 0,
              change: data.change || 0,
              changePercent: data.changePercent || 0,
              volume: data.volume || 0,
              turnover: data.turnover || 0,
              open: data.open || 0,
              high: data.high || 0,
              low: data.low || 0,
              prevClose: data.prevClose || 0,
              updateTime: data.updateTime || new Date().toISOString()
            }
            error.value = null
          }
        }
      } 
      // 可转债模式使用可转债专用接口
      else if (props.isCbMode) {
        if (props.fetchData) {
          // 可转债模式下，market参数是可选的，因为可以根据代码自动推断
          const data = await props.fetchData(props.symbol, props.market || 'SH')
          quoteData.value = {
            symbol: data.symbol || '',
            name: data.name || '',
            market: (data.market === 'SH' || data.market === 'SZ') ? data.market : 'SH',
            lastPrice: data.lastPrice || 0,
            change: data.change || 0,
            changePercent: data.changePercent || 0,
            volume: data.volume || 0,
            turnover: data.turnover || 0,
            open: data.open || 0,
            high: data.high || 0,
            low: data.low || 0,
            prevClose: data.prevClose || 0,
            updateTime: data.updateTime || new Date().toISOString()
          }
          error.value = null
          return
        }
        
        if (fetchCbQuote) {
          const data = await fetchCbQuote(props.symbol)
          if (data) {
            quoteData.value = {
              symbol: data.symbol || '',
              name: data.name || '',
              market: (data.market === 'SH' || data.market === 'SZ') ? data.market : 'SH',
              lastPrice: data.lastPrice || 0,
              change: data.change || 0,
              changePercent: data.changePercent || 0,
              volume: data.volume || 0,
              turnover: data.turnover || 0,
              open: data.open || 0,
              high: data.high || 0,
              low: data.low || 0,
              prevClose: data.prevClose || 0,
              updateTime: data.updateTime || new Date().toISOString()
            }
            error.value = null
          }
        }
      }
      // 股票模式使用通用接口
      else {
        if (props.fetchData) {
          const data = await props.fetchData(props.symbol, props.market)
          quoteData.value = {
            symbol: data.symbol || '',
            name: data.name || '',
            market: (data.market === 'SH' || data.market === 'SZ') ? data.market : 'SH',
            lastPrice: data.lastPrice || 0,
            change: data.change || 0,
            changePercent: data.changePercent || 0,
            volume: data.volume || 0,
            turnover: data.turnover || 0,
            open: data.open || 0,
            high: data.high || 0,
            low: data.low || 0,
            prevClose: data.prevClose || 0,
            updateTime: data.updateTime || new Date().toISOString()
          }
          error.value = null
        } else {
          // 使用HTTP API获取初始数据
          const response = await http.get(`/api/stock/quote?symbol=${props.symbol}&market=${props.market}`)
          if (response?.data) {
            const data = response.data
            quoteData.value = {
              symbol: data.symbol || props.symbol,
              name: data.name || '',
              market: data.market || props.market,
              lastPrice: data.lastPrice || data.last || 0,
              change: data.change || (data.lastPrice || data.last || 0) - (data.prevClose || data.pre_close || 0),
              changePercent: data.changePercent || (data.prevClose || data.pre_close || 0) !== 0 
                ? (((data.lastPrice || data.last || 0) - (data.prevClose || data.pre_close || 0)) / (data.prevClose || data.pre_close || 1)) * 100
                : 0,
              volume: data.volume || 0,
              turnover: data.turnover || data.amount || 0,
              open: data.open || 0,
              high: data.high || 0,
              low: data.low || 0,
              prevClose: data.prevClose || data.pre_close || 0,
              updateTime: data.updateTime || data.timestamp || new Date().toISOString()
            }
            error.value = null
          }
        }
      }
    } catch (err: any) {
      error.value = err?.message || '获取初始报价失败'
    } finally {
      loading.value = false
    }
  }

  // 订阅实时报价（SSE方式）
  const subscribeQuote = async () => {
    if (!props.symbol || !props.market) {
      return
    }
    
    // 可转债模式使用可转债专用的SSE服务
    if (props.isCbMode) {
      if (!props.symbol || !props.market) {
        error.value = '参数无效，无法建立SSE连接'
        loading.value = false
        return
      }
      
      try {
        // 先获取初始数据
        await fetchInitialQuote()
        
        // 通过依赖注入获取CB WebSocket API服务，避免直接依赖
        const cbWsApi = serviceRegistry.get<ICbWsApiService>(SERVICE_KEYS.CB_WS_API)
        if (!cbWsApi) {
          throw new Error('CB WebSocket API服务未注册')
        }
        // 取消之前的订阅
        cbWsApi.unsubscribeQuote()
        
        // 建立SSE连接，持续接收数据更新
        cbWsApi.subscribeQuote(props.symbol!, props.market as 'SH' | 'SZ', {
          onQuoteUpdate: (quote: ConvertibleBondQuote) => {
            try {

              // 安全地解析数值字段
              const lastPrice = quote.lastPrice !== undefined && quote.lastPrice !== null ? 
                parseFloat(quote.lastPrice.toString()) : 
                ((quote as any).last !== undefined && (quote as any).last !== null ? parseFloat((quote as any).last.toString()) : 0)
              const prevClose = quote.prevClose !== undefined && quote.prevClose !== null ? 
                parseFloat(quote.prevClose.toString()) : 
                ((quote as any).pre_close !== undefined && (quote as any).pre_close !== null ? parseFloat((quote as any).pre_close.toString()) : 0)
              const open = quote.open !== undefined && quote.open !== null ? parseFloat(quote.open.toString()) : 0
              const high = quote.high !== undefined && quote.high !== null ? parseFloat(quote.high.toString()) : 0
              const low = quote.low !== undefined && quote.low !== null ? parseFloat(quote.low.toString()) : 0
              const volume = quote.volume !== undefined && quote.volume !== null ? parseFloat(quote.volume.toString()) : 0
              const turnover = quote.turnover !== undefined && quote.turnover !== null ? 
                parseFloat(quote.turnover.toString()) : 
                ((quote as any).amount !== undefined && (quote as any).amount !== null ? parseFloat((quote as any).amount.toString()) : 0)
            
              // 计算涨跌额和涨跌幅
              let change = quote.change
              let changePercent = quote.changePercent
            
              // 如果没有提供涨跌额或涨跌幅，则计算
              if ((change === undefined || change === null) && lastPrice > 0 && prevClose > 0) {
                change = lastPrice - prevClose
              }
              if ((changePercent === undefined || changePercent === null) && lastPrice > 0 && prevClose > 0 && prevClose !== 0) {
                changePercent = ((lastPrice - prevClose) / prevClose) * 100
              }
            
              const convertedQuote: SharedRealTimeQuoteData = {
                symbol: quote.symbol || '',
                name: quote.name || quoteData.value?.name || props.quote?.name || '',
                market: quote.market || 'SH',
                lastPrice: lastPrice,
                change: change !== undefined && change !== null ? change : 0,
                changePercent: changePercent !== undefined && changePercent !== null ? changePercent : 0,
                volume: volume,
                turnover: turnover,
                open: open,
                high: high,
                low: low,
                prevClose: prevClose,
                updateTime: quote.updateTime || new Date().toISOString()
              }
              

            
              // 触发动画效果
              if (previousPrice !== null && previousPrice !== convertedQuote.lastPrice) {
                priceAnimationClass.value = convertedQuote.lastPrice > previousPrice ? 'price-up' : 'price-down'
                setTimeout(() => {
                  priceAnimationClass.value = ''
                }, 300)
              }
              previousPrice = convertedQuote.lastPrice
              
              quoteData.value = convertedQuote
              error.value = null
              isSseConnected.value = true
              loading.value = false
              

            } catch (error: any) {
              console.error('Error processing CB quote data:', error)
              console.error('Raw CB quote data:', quote)
              error.value = '数据处理错误: ' + (error?.message || '未知错误')
              isSseConnected.value = false
              loading.value = false
            }
          },
          onError: (err: Error) => {
            error.value = err.message || 'SSE连接错误'
            isSseConnected.value = false
            loading.value = false
          },
          onOpen: () => {
            isSseConnected.value = true
            error.value = null
          },
          onClose: () => {
            isSseConnected.value = false
          }
        })
      } catch (err: any) {
        error.value = err?.message || '订阅可转债报价失败'
        isSseConnected.value = false
        loading.value = false
      }
      
      return
    }
    
    // ETF模式使用ETF专用的SSE服务
    if (props.isEtfMode) {
      if (!props.symbol || !props.market) {
        error.value = '参数无效，无法建立SSE连接'
        loading.value = false
        return
      }
      
      // ETF WebSocket 实例已在 setup 顶层同步初始化
      if (etfQuoteWs) {
        etfQuoteWs.disconnect()
        await new Promise(resolve => setTimeout(resolve, 150))
        etfQuoteWs.updateParams(props.symbol, props.market as 'SH' | 'SZ', undefined, false)
        etfQuoteWs.connect()
      }
      
      isSseConnected.value = true
      loading.value = true
      
      if (etfStopWatch) {
        etfStopWatch()
        etfStopWatch = null
      }
      
      // 监听ETF报价更新
      etfStopWatch = watch(() => etfQuoteWs.quoteData.value, (newQuote) => {
        if (newQuote) {
          if (!(newQuote as any).symbol) {
            return
          }
          
          const lastPrice = (newQuote as any).lastPrice ?? (newQuote as any).last ?? 0
          const prevClose = (newQuote as any).prevClose ?? (newQuote as any).pre_close ?? 0
          const turnover = (newQuote as any).turnover ?? (newQuote as any).amount ?? 0
          const updateTime = (newQuote as any).updateTime ?? (newQuote as any).timestamp ?? (newQuote as any).time ?? new Date().toISOString()
          const change = (newQuote as any).change ?? (typeof lastPrice === 'number' && typeof prevClose === 'number' ? (lastPrice - prevClose) : 0)
          const changePercent = (newQuote as any).changePercent ?? (typeof prevClose === 'number' && prevClose !== 0 && typeof lastPrice === 'number' ? ((lastPrice - prevClose) / prevClose) * 100 : 0)
          
          const newQuoteData: SharedRealTimeQuoteData = {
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
          
          // 触发动画效果
          if (previousPrice !== null && previousPrice !== newQuoteData.lastPrice) {
            priceAnimationClass.value = newQuoteData.lastPrice > previousPrice ? 'price-up' : 'price-down'
            setTimeout(() => {
              priceAnimationClass.value = ''
            }, 300)
          }
          previousPrice = newQuoteData.lastPrice
          
          quoteData.value = { ...newQuoteData }
          error.value = null
          loading.value = false
        }
      }, { immediate: true })
      
      return
    }
    
    // 股票模式使用市场SSE服务
    try {
      // 先获取初始数据
      await fetchInitialQuote()
      
      // 通过依赖注入获取Market WebSocket API服务，避免直接依赖
      const marketWsApi = serviceRegistry.get<IMarketWsApiService>(SERVICE_KEYS.MARKET_WS_API)
      if (!marketWsApi) {
        throw new Error('Market WebSocket API服务未注册')
      }
      // 取消之前的订阅
      marketWsApi.unsubscribeQuote()
      
      // 建立SSE连接，持续接收数据更新
      marketWsApi.subscribeQuote(props.symbol!, props.market as 'SH' | 'SZ', {
        onQuoteUpdate: (quote: Quote) => {
          const convertedQuote: SharedRealTimeQuoteData = {
            symbol: quote.symbol,
            name: quote.name || quoteData.value?.name || props.quote?.name || '',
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
            setTimeout(() => {
              priceAnimationClass.value = ''
            }, 300)
          }
          previousPrice = convertedQuote.lastPrice
          
          quoteData.value = convertedQuote
          error.value = null
          isSseConnected.value = true
          loading.value = false
        },
        onError: (err: Error) => {
          error.value = err.message || 'SSE连接错误'
          isSseConnected.value = false
          loading.value = false
        },
        onOpen: () => {
          error.value = null
          isSseConnected.value = true
        },
        onClose: () => {
          isSseConnected.value = false
        }
      })
    } catch (err: any) {
      error.value = err?.message || '订阅报价失败'
      isSseConnected.value = false
      loading.value = false
    }
  }

  const refreshQuote = () => {
    // 重新订阅SSE
    subscribeQuote()
  }

  // 监听参数变化，重新订阅
  watch(() => [props.symbol, props.market], () => {
    subscribeQuote()
  }, { immediate: true })

  // 组件挂载时启动SSE订阅
  onMounted(() => {
    subscribeQuote()
  })

  // 组件卸载时停止SSE订阅
  onUnmounted(() => {
    if (props.isEtfMode) {
      if (etfStopWatch) {
        etfStopWatch()
        etfStopWatch = null
      }
      if (etfQuoteWs) {
        etfQuoteWs.disconnect()
      }
    } else if (props.isCbMode) {
      // 通过依赖注入获取CB WebSocket API服务，避免直接依赖
      const cbWsApi = serviceRegistry.get<ICbWsApiService>(SERVICE_KEYS.CB_WS_API)
      if (cbWsApi) {
        cbWsApi.unsubscribeQuote()
      }
    } else {
      // 通过依赖注入获取Market WebSocket API服务，避免直接依赖
      const marketWsApi = serviceRegistry.get<IMarketWsApiService>(SERVICE_KEYS.MARKET_WS_API)
      if (marketWsApi) {
        marketWsApi.unsubscribeQuote()
      }
    }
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
    refreshQuote,
    isSseConnected
  }
}