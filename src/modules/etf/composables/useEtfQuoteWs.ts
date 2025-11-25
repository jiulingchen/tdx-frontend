import { ref, onMounted, onBeforeUnmount } from 'vue'

export interface UseEtfQuoteWsOptions {
  symbol?: string
  market?: 'SH' | 'SZ'
  name?: string
  enabled?: boolean
  maxReconnectAttempts?: number
}

export function useEtfQuoteWs(options: UseEtfQuoteWsOptions) {
  const { name = '', enabled = true, maxReconnectAttempts = 5 } = options
  // 使用响应式变量存储symbol和market，以便动态更新
  const symbolRef = ref(options.symbol || '')
  const marketRef = ref(options.market || 'SH')
  const maxReconnectAttemptsRef = ref(maxReconnectAttempts)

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
  const ws = ref<EventSource | null>(null)
  const reconnectAttempts = ref(0)
  const reconnectInterval = 3000
  const connectionTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

  // 获取当前symbol和market的getter
  const getCurrentSymbol = () => symbolRef.value
  const getCurrentMarket = () => marketRef.value

  // SSE连接
  const connect = () => {
    const symbol = getCurrentSymbol()
    const market = getCurrentMarket()
    
    // 更严格的参数验证
    if (!symbol || !market || symbol === '' || !symbol.trim()) {
      console.warn('❌ ETF报价SSE连接失败：symbol 或 market 参数无效', { symbol, market })
      return
    }

    if (ws.value && wsConnected.value) {
      return
    }

    loading.value = true
    error.value = null

    // 构建SSE URL
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:'
    const host = window.location.host
    const sseUrl = `${protocol}//${host}/api/etf/sse/quote?symbol=${symbol}&market=${market}`
    
    // 添加调试日志
    
    try {
      ws.value = new EventSource(sseUrl)
    } catch (error) {
      console.error('❌ 创建ETF报价SSE连接失败:', error)
      const errorMessage = new Error('ETF报价SSE连接创建失败')
      handleError(errorMessage)
      return
    }

    // 设置连接超时
    connectionTimeout.value = setTimeout(() => {
      if (ws.value && ws.value.readyState === EventSource.CONNECTING) {
        console.warn('⏰ ETF报价SSE连接超时')
        ws.value.close()
        wsConnected.value = false
        loading.value = false
        const errorMessage = new Error('ETF报价SSE连接超时')
        handleError(errorMessage)
      }
    }, 5000) // 5秒超时

    ws.value.onopen = () => {
      if (connectionTimeout.value) {
        clearTimeout(connectionTimeout.value)
        connectionTimeout.value = null
      }
      wsConnected.value = true
      loading.value = false
      error.value = null
      reconnectAttempts.value = 0
      
    }

    // 监听默认的 message 事件
    ws.value.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data)
        // 支持多种消息结构：{type:'quote', data:{...}} 或 直接 {...}
        const payload = raw && typeof raw === 'object'
          ? (raw.type === 'quote' && raw.data ? raw.data : raw)
          : null
        
        if (payload && (payload.symbol || payload.last || payload.lastPrice)) {
          // 添加调试日志
          
          // 兼容两种字段风格
          const lastPriceRaw = payload.lastPrice ?? payload.last ?? 0
          const prevCloseRaw = payload.prevClose ?? payload.pre_close ?? 0
          const turnoverRaw = payload.turnover ?? payload.amount ?? 0
          const updateTime = payload.updateTime ?? payload.timestamp ?? payload.time ?? new Date().toISOString()
          const lastNum = typeof lastPriceRaw === 'string' ? parseFloat(lastPriceRaw) || 0 : lastPriceRaw || 0
          const prevCloseNum = typeof prevCloseRaw === 'string' ? parseFloat(prevCloseRaw) || 0 : prevCloseRaw || 0
          const turnoverNum = typeof turnoverRaw === 'string' ? parseFloat(turnoverRaw) || 0 : turnoverRaw || 0

          // 转换为统一格式
          const newQuoteData = {
            symbol: payload.symbol,
            name: payload.name || name || payload.symbol || '',
            market: payload.market,
            lastPrice: lastNum,
            change: lastNum && prevCloseNum ? lastNum - prevCloseNum : 0,
            changePercent: lastNum && prevCloseNum ? ((lastNum - prevCloseNum) / prevCloseNum) * 100 : 0,
            open: payload.open ?? 0,
            high: payload.high ?? 0,
            low: payload.low ?? 0,
            prevClose: prevCloseNum,
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            turnover: turnoverNum,
            updateTime
          }
          
          // 添加调试日志
          
          // 更新数据
          quoteData.value = JSON.parse(JSON.stringify(newQuoteData))
          
          loading.value = false
          error.value = null
          // 添加调试日志
        } else if (raw && raw.type === 'error') {
          console.error('ETF报价SSE错误消息:', raw.message)
          handleError(new Error(raw.message))
        }
      } catch (error) {
        console.error('Error parsing ETF SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    ws.value.addEventListener('quote', (event: any) => {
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

          const newQuoteData = {
            symbol: payload.symbol,
            name: payload.name || name || payload.symbol || '',
            market: payload.market,
            lastPrice: lastNum,
            change: lastNum && prevCloseNum ? lastNum - prevCloseNum : 0,
            changePercent: lastNum && prevCloseNum ? ((lastNum - prevCloseNum) / prevCloseNum) * 100 : 0,
            open: payload.open ?? 0,
            high: payload.high ?? 0,
            low: payload.low ?? 0,
            prevClose: prevCloseNum,
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            turnover: turnoverNum,
            updateTime
          }
          
          quoteData.value = JSON.parse(JSON.stringify(newQuoteData))
          
          loading.value = false
          error.value = null
        }
      } catch (error) {
        console.error('Error parsing ETF SSE quote event:', error)
      }
    })

    ws.value.onerror = (error) => {
      if (connectionTimeout.value) {
        clearTimeout(connectionTimeout.value)
        connectionTimeout.value = null
      }
      
      console.error('ETF报价SSE error for', symbol, market, ':', error)
      
      // 检查 EventSource 状态
      if (ws.value && ws.value.readyState === EventSource.CLOSED) {
        wsConnected.value = false
        const errorMessage = new Error('ETF SSE连接失败')
        handleError(errorMessage)
        disconnect()
      } else if (ws.value && ws.value.readyState === EventSource.CONNECTING) {
        const errorMessage = new Error('ETF SSE连接错误')
        handleError(errorMessage)
      }
    }
  }

  // 断开连接
  const disconnect = () => {
    if (connectionTimeout.value) {
      clearTimeout(connectionTimeout.value)
      connectionTimeout.value = null
    }

    if (ws.value) {
      ws.value.close()
      ws.value = null
    }
    wsConnected.value = false
    loading.value = false
    // 注意：这里不重置 reconnectAttempts，只有在成功连接后才重置
  }

  // 重试连接
  const retry = () => {
    // 检查是否超过最大重连次数
    if (reconnectAttempts.value >= maxReconnectAttemptsRef.value) {
      console.warn('❌ 已达到最大重连次数，停止重连')
      handleError(new Error('已达到最大重连次数'))
      return
    }
        
    disconnect()
    reconnectAttempts.value++
    console.log(`⏳ 正在尝试第 ${reconnectAttempts.value} 次重连...`)
    setTimeout(() => {
      connect()
    }, reconnectInterval)
  }

  // 错误处理
  const handleError = (err: Error) => {
    error.value = err.message
    loading.value = false
    wsConnected.value = false
  }

  // 更新参数
  const updateParams = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newName?: string) => {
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
    
    // 如果参数有变化，重新连接
    if (shouldReconnect) {
      disconnect()
      setTimeout(() => {
        connect()
      }, 100)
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