/**
 * 实时报价组合式函数（使用SSE）
 * 完全依赖SSE进行数据接收，不使用HTTP轮询
 */

import { ref, watch, watchEffect, onMounted, onBeforeUnmount, onUnmounted, computed } from 'vue'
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
  let etfTimeoutId: ReturnType<typeof setTimeout> | null = null // ETF数据等待超时器ID
  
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
      loading.value = false
      return
    }

    try {
      loading.value = true
      error.value = null
      
      // ETF模式使用ETF专用接口
      if (props.isEtfMode) {
        if (props.fetchData) {
          const data = await props.fetchData(props.symbol, props.market)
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
            loading.value = false
          } else {
            // 如果fetchData返回null或undefined，说明数据获取失败
            error.value = '无法获取ETF报价数据'
            quoteData.value = null
            loading.value = false
          }
          return
        }
        
        if (fetchEtfQuote) {
          try {
            const data = await fetchEtfQuote(props.symbol, props.market as 'SH' | 'SZ')
            if (data && (data.lastPrice !== 0 || data.prevClose !== 0 || data.open !== 0)) {
              // 只有当数据有效（至少有一个价格字段不为0）时才设置数据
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
              loading.value = false
            } else {
              // 如果数据全为0，说明数据获取失败
              error.value = '无法获取ETF报价数据，标的可能不存在或数据源暂时无法获取'
              quoteData.value = null
              loading.value = false
            }
          } catch (err: any) {
            // 捕获错误，设置错误信息
            error.value = err?.message || '无法获取ETF报价数据，标的可能不存在或数据源暂时无法获取'
            quoteData.value = null
            loading.value = false
          }
        } else {
          // 如果没有fetchEtfQuote函数，说明配置有问题
          error.value = 'ETF报价服务未正确配置'
          quoteData.value = null
          loading.value = false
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
      // 确保在错误时也清除loading状态
      loading.value = false
      // 如果获取失败且没有数据，确保quoteData为null以便显示"暂无数据"
      if (!quoteData.value) {
        quoteData.value = null
      }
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
      
      try {
        // 先获取初始数据，确保有数据显示
        await fetchInitialQuote()
        
        // ETF WebSocket 实例已在 setup 顶层同步初始化
        if (etfQuoteWs) {
          // 使用 updateParams 来更新参数并重新连接（内部会处理断开和重连）
          // 不需要手动调用 disconnect 和 connect，避免重复操作
          etfQuoteWs.updateParams(props.symbol, props.market as 'SH' | 'SZ')
        }
        
        isSseConnected.value = true
        // 注意：不要在这里设置loading为true，因为fetchInitialQuote已经处理了loading状态
        // 如果初始数据获取成功，loading应该已经是false了
        
        if (etfStopWatch) {
          etfStopWatch()
          etfStopWatch = null
        }
        
        // 监听ETF报价更新 - 使用 watchEffect 确保能监听到所有变化
        // 保存上一次的值，用于判断数据是否真正更新
        let lastQuoteData: any = null
        
        etfStopWatch = watchEffect(() => {
          // watchEffect 会自动追踪依赖，当 etfQuoteWs.quoteData.value 变化时会自动执行
          const newQuote = etfQuoteWs?.quoteData?.value
          
          // 检查是否已有初始数据（从fetchInitialQuote获取）
          const hasInitialData = !!quoteData.value
          
          if (!newQuote) {
            // 如果没有WebSocket数据，但已经有初始数据，说明只是WebSocket暂时没有更新
            // 不需要清空数据，保持显示初始数据
            if (hasInitialData) {
              // 清理超时器
              if (etfTimeoutId) {
                clearTimeout(etfTimeoutId)
                etfTimeoutId = null
              }
              return
            }
            // 如果既没有初始数据，也没有WebSocket数据，清理超时器
            if (etfTimeoutId) {
              clearTimeout(etfTimeoutId)
              etfTimeoutId = null
            }
            return
          }
          
          // 检查是否有symbol字段
          const symbol = (newQuote as any).symbol || (newQuote as any)?.symbol
          if (!symbol) {
            console.warn('[RealTimeQuote-ETF] 报价数据缺少symbol字段:', newQuote)
            // 如果已经有初始数据，不需要清除loading状态
            if (!hasInitialData) {
              loading.value = false
            }
            // 清理超时器
            if (etfTimeoutId) {
              clearTimeout(etfTimeoutId)
              etfTimeoutId = null
            }
            return
          }
          
          // 检查数据是否真正更新（避免处理初始值0）
          const currentLastPrice = (newQuote as any).last_price ?? (newQuote as any).lastPrice ?? (newQuote as any).last ?? 0
          
          // 清理超时器（如果收到任何数据，都清理超时器）
          if (etfTimeoutId) {
            clearTimeout(etfTimeoutId)
            etfTimeoutId = null
          }
          
          // 如果价格是0且没有初始数据，且这是第一次收到数据，等待真实数据（但设置超时，避免一直loading）
          // 注意：如果已经有初始数据（从fetchInitialQuote获取），则直接处理，不需要等待
          // 如果已经有lastQuoteData，说明之前已经处理过数据了，直接处理
          if (currentLastPrice === 0 && !lastQuoteData && !hasInitialData) {
            // 设置超时：如果5秒后还没有真实数据，清除loading状态并设置错误信息
            etfTimeoutId = setTimeout(() => {
              // 再次检查，确保状态没有改变
              const latestQuote = etfQuoteWs?.quoteData?.value
              const latestPrice = latestQuote ? ((latestQuote as any).last_price ?? (latestQuote as any).lastPrice ?? (latestQuote as any).last ?? 0) : 0
              
              // 如果还是没有数据，才设置错误
              if (latestPrice === 0 && !quoteData.value && !lastQuoteData) {
                console.warn('[RealTimeQuote-ETF] 等待真实数据超时，清除loading状态')
                loading.value = false
                // 设置错误信息，让用户知道数据获取失败
                error.value = '无法获取实时报价数据，请检查网络连接或稍后重试'
                quoteData.value = null
              }
              etfTimeoutId = null
            }, 5000)
            return
          }
          
          // 如果数据没有变化，跳过处理（避免重复更新）
          // 注意：使用更宽松的比较，避免因为字段名不同而误判
          const lastPriceFromLast = lastQuoteData ? ((lastQuoteData as any).last_price ?? (lastQuoteData as any).lastPrice ?? (lastQuoteData as any).last ?? 0) : null
          const preCloseFromLast = lastQuoteData ? ((lastQuoteData as any).pre_close ?? (lastQuoteData as any).preClose ?? (lastQuoteData as any).prevClose ?? 0) : null
          const preCloseFromNew = (newQuote as any).pre_close ?? (newQuote as any).preClose ?? (newQuote as any).prevClose ?? 0
          
          if (lastQuoteData && 
              lastPriceFromLast === currentLastPrice && 
              (lastQuoteData as any).symbol === symbol &&
              preCloseFromLast === preCloseFromNew) {
            return
          }
          
          lastQuoteData = { ...newQuote }
            
            // 字段映射：后端返回 last_price，前端使用 lastPrice
            const lastPrice = (newQuote as any).last_price ?? (newQuote as any).lastPrice ?? (newQuote as any).last ?? 0
            const prevClose = (newQuote as any).pre_close ?? (newQuote as any).preClose ?? (newQuote as any).prevClose ?? (newQuote as any).preClosePrice ?? 0
            const turnover = (newQuote as any).turnover ?? (newQuote as any).amount ?? 0
            const updateTime = (newQuote as any).updateTime ?? (newQuote as any).timestamp ?? (newQuote as any).time ?? new Date().toISOString()
            const change = (newQuote as any).change ?? (typeof lastPrice === 'number' && typeof prevClose === 'number' ? (lastPrice - prevClose) : 0)
            const changePercent = (newQuote as any).changePercent ?? (typeof prevClose === 'number' && prevClose !== 0 && typeof lastPrice === 'number' ? ((lastPrice - prevClose) / prevClose) * 100 : 0)
            
            // 确保数值正确转换（不使用 || 0，避免0值被误判）
            const lastPriceNum = typeof lastPrice === 'string' 
              ? (isNaN(parseFloat(lastPrice)) ? 0 : parseFloat(lastPrice))
              : (typeof lastPrice === 'number' ? lastPrice : 0)
            const prevCloseNum = typeof prevClose === 'string'
              ? (isNaN(parseFloat(prevClose)) ? 0 : parseFloat(prevClose))
              : (typeof prevClose === 'number' ? prevClose : 0)
            const openNum = typeof (newQuote as any).open === 'string'
              ? (isNaN(parseFloat((newQuote as any).open)) ? 0 : parseFloat((newQuote as any).open))
              : (typeof (newQuote as any).open === 'number' ? (newQuote as any).open : 0)
            const highNum = typeof (newQuote as any).high === 'string'
              ? (isNaN(parseFloat((newQuote as any).high)) ? 0 : parseFloat((newQuote as any).high))
              : (typeof (newQuote as any).high === 'number' ? (newQuote as any).high : 0)
            const lowNum = typeof (newQuote as any).low === 'string'
              ? (isNaN(parseFloat((newQuote as any).low)) ? 0 : parseFloat((newQuote as any).low))
              : (typeof (newQuote as any).low === 'number' ? (newQuote as any).low : 0)
            const volumeNum = typeof (newQuote as any).volume === 'string'
              ? (isNaN(parseFloat((newQuote as any).volume)) ? 0 : parseFloat((newQuote as any).volume))
              : (typeof (newQuote as any).volume === 'number' ? (newQuote as any).volume : 0)
            const turnoverNum = typeof turnover === 'string'
              ? (isNaN(parseFloat(turnover)) ? 0 : parseFloat(turnover))
              : (typeof turnover === 'number' ? turnover : 0)
            const changeNum = typeof change === 'string'
              ? (isNaN(parseFloat(change)) ? 0 : parseFloat(change))
              : (typeof change === 'number' ? change : 0)
            const changePercentNum = typeof changePercent === 'string'
              ? (isNaN(parseFloat(changePercent)) ? 0 : parseFloat(changePercent))
              : (typeof changePercent === 'number' ? changePercent : 0)
            
            // 检查数据是否有效（至少有一个价格字段不为0，或者有prevClose不为0）
            // 这样可以避免显示全0的数据
            const hasValidData = lastPriceNum !== 0 || prevCloseNum !== 0 || openNum !== 0 || highNum !== 0 || lowNum !== 0
            
            if (hasValidData || prevCloseNum !== 0) {
              // 只有当数据有效时才更新
              const newQuoteData: SharedRealTimeQuoteData = {
                symbol: (newQuote as any).symbol || props.symbol || '',
                name: (newQuote as any).name || props.quote?.name || '',
                market: (newQuote as any).market || props.market || 'SH',
                lastPrice: lastPriceNum,
                open: openNum,
                high: highNum,
                low: lowNum,
                prevClose: prevCloseNum,
                volume: volumeNum,
                turnover: turnoverNum,
                change: changeNum,
                changePercent: changePercentNum,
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
            } else {
              // 如果数据全为0，且没有初始数据，设置错误信息
              if (!hasInitialData) {
                error.value = '无法获取实时报价数据，请检查网络连接或稍后重试'
                quoteData.value = null
                loading.value = false
              }
              // 如果有初始数据，保持显示初始数据，不清空
            }
        }) // watchEffect 会自动追踪依赖，无需 immediate 和 deep 选项
      } catch (err: any) {
        console.error('[RealTimeQuote-ETF] 订阅失败:', err)
        error.value = err?.message || '订阅ETF报价失败'
        loading.value = false
        isSseConnected.value = false
      }
      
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
          // 字段映射：后端返回 last_price，前端使用 lastPrice
          const lastPrice = (quote as any).last_price ?? quote.last ?? 0
          const prevClose = (quote as any).pre_close ?? quote.pre_close ?? 0
          const openPrice = (quote as any).open_price ?? quote.open ?? 0
          const highPrice = (quote as any).high_price ?? quote.high ?? 0
          const lowPrice = (quote as any).low_price ?? quote.low ?? 0
          
          const convertedQuote: SharedRealTimeQuoteData = {
            symbol: quote.symbol,
            name: quote.name || quoteData.value?.name || props.quote?.name || '',
            market: quote.market,
            lastPrice: typeof lastPrice === 'string' ? parseFloat(lastPrice) || 0 : (lastPrice || 0),
            change: typeof lastPrice === 'number' && typeof prevClose === 'number' ? lastPrice - prevClose : 0,
            changePercent: typeof prevClose === 'number' && prevClose !== 0 && typeof lastPrice === 'number'
              ? ((lastPrice - prevClose) / prevClose) * 100 
              : 0,
            volume: quote.volume || 0,
            turnover: quote.amount || 0,
            open: typeof openPrice === 'string' ? parseFloat(openPrice) || 0 : (openPrice || 0),
            high: typeof highPrice === 'string' ? parseFloat(highPrice) || 0 : (highPrice || 0),
            low: typeof lowPrice === 'string' ? parseFloat(lowPrice) || 0 : (lowPrice || 0),
            prevClose: typeof prevClose === 'string' ? parseFloat(prevClose) || 0 : (prevClose || 0),
            updateTime: quote.timestamp || new Date().toISOString()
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

  // 监听参数变化，重新订阅（添加防抖和值变化检查）
  let subscribeTimer: ReturnType<typeof setTimeout> | null = null
  let lastSymbol: string | undefined = undefined
  let lastMarket: string | undefined = undefined
  
  watch(() => [props.symbol, props.market], ([newSymbol, newMarket], [oldSymbol, oldMarket]) => {
    // 检查值是否真的变化
    if (newSymbol === oldSymbol && newMarket === oldMarket) {
      return
    }
    
    // 清除之前的防抖定时器
    if (subscribeTimer) {
      clearTimeout(subscribeTimer)
      subscribeTimer = null
    }
    
    // 防抖：延迟重新订阅，避免参数连续变化时频繁重新订阅
    subscribeTimer = setTimeout(() => {
      // 再次检查值是否变化（防止在延迟期间值又变回去了）
      if (props.symbol !== lastSymbol || props.market !== lastMarket) {
        lastSymbol = props.symbol
        lastMarket = props.market
        subscribeQuote()
      }
      subscribeTimer = null
    }, 300) // 300ms防抖
  }, { immediate: false }) // 移除 immediate，避免与 onMounted 重复调用

  // 组件挂载时启动SSE订阅
  onMounted(() => {
    lastSymbol = props.symbol
    lastMarket = props.market
    subscribeQuote()
  })
  
  // 组件卸载时清理定时器
  onBeforeUnmount(() => {
    if (subscribeTimer) {
      clearTimeout(subscribeTimer)
      subscribeTimer = null
    }
  })

  // 组件卸载时停止SSE订阅
  onUnmounted(() => {
    if (props.isEtfMode) {
      // 清理超时器
      if (etfTimeoutId) {
        clearTimeout(etfTimeoutId)
        etfTimeoutId = null
      }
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