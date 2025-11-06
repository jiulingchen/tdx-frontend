import { ref, onMounted, onBeforeUnmount } from 'vue'
import type { Schemas } from '@/types/generated/api-types'

export interface UseEtfQuoteWsOptions {
  symbol?: string
  market?: 'SH' | 'SZ'
  name?: string
  enabled?: boolean
}

export function useEtfQuoteWs(options: UseEtfQuoteWsOptions) {
  const { name = '', enabled = true } = options
  // 使用响应式变量存储symbol和market，以便动态更新
  const symbolRef = ref(options.symbol || '')
  const marketRef = ref(options.market || 'SH')

  // 状态
  const quoteData = ref<any>({
    symbol: symbolRef.value,
    market: marketRef.value,
    last: 0,
    open: 0,
    high: 0,
    low: 0,
    pre_close: 0,
    volume: 0,
    amount: 0,
    timestamp: new Date().toISOString(),
    name: name
  })
  
  const loading = ref(false)
  const error = ref<string | null>(null)
  const wsConnected = ref(false)
  const eventSource = ref<EventSource | null>(null)

  // 获取当前symbol和market的getter
  const getCurrentSymbol = () => symbolRef.value
  const getCurrentMarket = () => marketRef.value

  // SSE连接
  const connect = () => {
    const symbol = getCurrentSymbol()
    const market = getCurrentMarket()
    
    // 更严格的参数验证：确保symbol和market都是有效的非空字符串
    if (!symbol || !market || 
        symbol === '' || market === '' || 
        !symbol.trim() || !market.trim()) {
      console.warn('❌ ETF报价SSE连接失败：symbol 或 market 参数无效', { symbol, market })
      handleError(new Error('参数无效，无法建立SSE连接'))
      return
    }

    if (eventSource.value && eventSource.value.readyState === EventSource.OPEN) {
      return
    }

    loading.value = true
    error.value = null

    // 将 WebSocket URL 转换为 SSE URL
    const protocol = window.location.protocol === 'https:' ? 'https://' : 'http://'
    const host = window.location.host
    const sseUrl = `${protocol}${host}/api/etf/sse/quote?symbol=${symbol}&market=${market}`
    
    try {
      eventSource.value = new EventSource(sseUrl)
    } catch (error) {
      console.error('创建ETF报价SSE连接失败:', error)
      const errorMessage = new Error('ETF报价SSE连接创建失败')
      handleError(errorMessage)
      return
    }

    eventSource.value.onopen = () => {
      wsConnected.value = true
      loading.value = false
      error.value = null
    }

    // 监听默认的 message 事件
    eventSource.value.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data)
        // 支持多种消息结构：{type:'quote', data:{...}} 或 直接 {...}
        const payload = raw && typeof raw === 'object'
          ? (raw.type === 'quote' && raw.data ? raw.data : raw)
          : null
        if (payload && (payload.symbol || payload.last || payload.lastPrice)) {
          // 兼容两种字段风格
          const lastPriceRaw = payload.lastPrice ?? payload.last ?? 0
          const prevCloseRaw = payload.prevClose ?? payload.pre_close ?? 0
          const turnoverRaw = payload.turnover ?? payload.amount ?? 0
          const updateTime = payload.updateTime ?? payload.timestamp ?? payload.time ?? new Date().toISOString()
          const lastNum = typeof lastPriceRaw === 'string' ? parseFloat(lastPriceRaw) || 0 : lastPriceRaw || 0
          const prevCloseNum = typeof prevCloseRaw === 'string' ? parseFloat(prevCloseRaw) || 0 : prevCloseRaw || 0
          const turnoverNum = typeof turnoverRaw === 'string' ? parseFloat(turnoverRaw) || 0 : turnoverRaw || 0

          // 同时写入两套字段，确保上层读取兼容
          const q: any = {
            symbol: payload.symbol,
            market: payload.market,
            name: payload.name || name,
            last: lastNum,
            lastPrice: lastNum,
            open: payload.open ?? 0,
            high: payload.high ?? 0,
            low: payload.low ?? 0,
            pre_close: prevCloseNum,
            prevClose: prevCloseNum,
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            amount: turnoverNum,
            turnover: turnoverNum,
            timestamp: updateTime,
            updateTime
          }
          quoteData.value = q
          loading.value = false
          error.value = null
        } else if (raw && raw.type === 'error') {
          handleError(new Error(raw.message || 'ETF报价错误'))
        }
      } catch (e) {
        // 忽略无法解析的数据
      }
    }

    // 监听自定义事件类型
    eventSource.value.addEventListener('quote', (event: any) => {
      try {
        const raw = JSON.parse(event.data)
        const payload = raw && typeof raw === 'object'
          ? (raw.type === 'quote' && raw.data ? raw.data : raw)
          : null
        if (payload && (payload.symbol || payload.last || payload.lastPrice)) {
          const lastPriceRaw = payload.lastPrice ?? payload.last ?? 0
          const prevCloseRaw = payload.prevClose ?? payload.pre_close ?? 0
          const turnoverRaw = payload.turnover ?? payload.amount ?? 0
          const updateTime = payload.updateTime ?? payload.timestamp ?? payload.time ?? new Date().toISOString()
          const lastNum = typeof lastPriceRaw === 'string' ? parseFloat(lastPriceRaw) || 0 : lastPriceRaw || 0
          const prevCloseNum = typeof prevCloseRaw === 'string' ? parseFloat(prevCloseRaw) || 0 : prevCloseRaw || 0
          const turnoverNum = typeof turnoverRaw === 'string' ? parseFloat(turnoverRaw) || 0 : turnoverRaw || 0

          const q: any = {
            symbol: payload.symbol,
            market: payload.market,
            name: payload.name || name,
            last: lastNum,
            lastPrice: lastNum,
            open: payload.open ?? 0,
            high: payload.high ?? 0,
            low: payload.low ?? 0,
            pre_close: prevCloseNum,
            prevClose: prevCloseNum,
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            amount: turnoverNum,
            turnover: turnoverNum,
            timestamp: updateTime,
            updateTime
          }
          quoteData.value = q
          loading.value = false
          error.value = null
        }
      } catch (e) {
        // 忽略无法解析的数据
      }
    })

    eventSource.value.onerror = (error) => {
      console.error('ETF报价SSE error for', symbol, market, ':', error)
      
      // 检查 EventSource 状态
      if (eventSource.value && eventSource.value.readyState === EventSource.CLOSED) {
        wsConnected.value = false
        loading.value = false
        handleError(new Error('ETF报价SSE连接错误'))
      } else if (eventSource.value && eventSource.value.readyState === EventSource.CONNECTING) {
        // 正在连接中，等待连接完成
        const errorMessage = new Error('ETF报价SSE连接错误')
        handleError(errorMessage)
      }
    }

    // EventSource 自动处理重连，不需要手动实现
  }

  // 断开连接
  const disconnect = () => {
    if (eventSource.value) {
      eventSource.value.close()
      eventSource.value = null
    }
    wsConnected.value = false
    loading.value = false
  }

  // 重试连接
  const retry = () => {
    disconnect()
    setTimeout(() => {
      connect()
    }, 1000)
  }

  // 错误处理
  const handleError = (err: Error) => {
    error.value = err.message
    loading.value = false
    wsConnected.value = false
  }

  // 防抖定时器，避免频繁重新连接
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null

  // 更新参数
  const updateParams = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newName?: string, autoReconnect: boolean = true) => {
    let shouldReconnect = false
    
    if (newSymbol !== undefined && newSymbol !== symbolRef.value) {
      // 更新symbol
      symbolRef.value = newSymbol
      quoteData.value.symbol = newSymbol
      shouldReconnect = true
    }
    
    if (newMarket !== undefined && newMarket !== marketRef.value) {
      // 更新market
      marketRef.value = newMarket
      quoteData.value.market = newMarket
      shouldReconnect = true
    }
    
    if (newName !== undefined) {
      quoteData.value.name = newName
    }
    
    // 如果参数有变化且允许自动重新连接，重新连接（使用防抖）
    if (shouldReconnect && autoReconnect) {
      // 清除之前的防抖定时器
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      
      disconnect()
      // 延迟重新连接，确保旧连接完全关闭
      reconnectTimer = setTimeout(() => {
        connect()
        reconnectTimer = null
      }, 150)
    }
  }

  // 组件挂载时连接
  onMounted(() => {
    if (enabled) {
      // 延迟连接，确保参数已正确设置
      setTimeout(() => {
        connect()
      }, 100)
    }
  })

  // 组件卸载时断开连接
  onBeforeUnmount(() => {
    // 清除防抖定时器
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    disconnect()
  })

  return {
    // 状态
    quoteData,
    loading,
    error,
    wsConnected,
    
    // 方法
    connect,
    disconnect,
    retry,
    updateParams
  }
}