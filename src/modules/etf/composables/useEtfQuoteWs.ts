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

  // 状态 - 初始化时使用多种字段名，确保兼容性
  const quoteData = ref<any>({
    symbol: symbolRef.value,
    market: marketRef.value,
    last: 0,
    last_price: 0, // 添加 last_price 字段
    lastPrice: 0, // 添加 lastPrice 字段
    open: 0,
    open_price: 0, // 添加 open_price 字段
    high: 0,
    high_price: 0, // 添加 high_price 字段
    low: 0,
    low_price: 0, // 添加 low_price 字段
    pre_close: 0,
    prevClose: 0, // 添加 prevClose 字段
    preClosePrice: 0, // 添加 preClosePrice 字段
    volume: 0,
    amount: 0,
    turnover: 0, // 添加 turnover 字段
    timestamp: new Date().toISOString(),
    updateTime: new Date().toISOString(), // 添加 updateTime 字段
    name: name
  })
  
  const loading = ref(false)
  const error = ref<string | null>(null)
  const wsConnected = ref(false)
  const ws = ref<EventSource | null>(null)
  const reconnectAttempts = ref(0)
  const reconnectInterval = 3000
  const connectionTimeout = ref<ReturnType<typeof setTimeout> | null>(null)
  
  // 保存当前连接的symbol和market，用于检测变化
  const connectedSymbol = ref<string | null>(null)
  const connectedMarket = ref<'SH' | 'SZ' | null>(null)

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

    // 如果已经连接，检查symbol或market是否变化
    if (ws.value && wsConnected.value) {
      // 如果symbol或market变化了，先断开旧连接
      if (connectedSymbol.value !== symbol || connectedMarket.value !== market) {
        disconnect()
        // 继续执行下面的连接逻辑
      } else {
        // 相同的symbol和market，无需重新连接
        return
      }
    }

    loading.value = true
    error.value = null

    // 构建SSE URL - 确保连接到正确的ETF服务端口8003
    let protocol = window.location.protocol === 'https:' ? 'https:' : 'http:'
    let host = window.location.host
    let sseUrl = `${protocol}//${host}/api/etf/sse/quote?symbol=${symbol}&market=${market}`
    
    try {
      const etfApiUrl = import.meta.env.VITE_ETF_API_URL
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
      let base: URL | null = null
      
      if (etfApiUrl) {
        base = new URL(etfApiUrl)
      } else if (apiBaseUrl) {
        base = new URL(apiBaseUrl)
        // 如果API_BASE_URL是8000或没有端口，ETF服务在8003端口
        if (base.port === '8000' || (!base.port && base.hostname === 'localhost')) {
          base.port = '8003'
        } else if (!base.port) {
          base.port = '8003'
        }
      }
      
      if (base) {
        protocol = base.protocol === 'https:' ? 'https:' : 'http:'
        host = base.host
        sseUrl = `${protocol}//${host}/api/etf/sse/quote?symbol=${symbol}&market=${market}`
      } else {
        // 如果没有环境变量，使用默认的ETF服务端口8003
        const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
        if (isDev) {
          host = 'localhost:8003'
        } else {
          // 生产环境：尝试从当前host推断，改为8003端口
          const currentUrl = new URL(window.location.href)
          if (currentUrl.port === '8000' || (!currentUrl.port && currentUrl.hostname === 'localhost')) {
            host = `${currentUrl.hostname}:8003`
          } else {
            host = `${currentUrl.hostname}:8003`
          }
        }
        sseUrl = `${protocol}//${host}/api/etf/sse/quote?symbol=${symbol}&market=${market}`
      }
    } catch (err) {
      console.warn('[ETF-SSE] 构建URL失败，使用默认值:', err)
      // 回退到使用8003端口
      const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
      if (isDev) {
        host = 'localhost:8003'
        sseUrl = `${protocol}//${host}/api/etf/sse/quote?symbol=${symbol}&market=${market}`
      }
    }
    
    // 添加调试日志
    
    try {
      ws.value = new EventSource(sseUrl)
    } catch (error) {
      console.error('❌ 创建ETF报价SSE连接失败:', error)
      const errorMessage = new Error('ETF报价SSE连接创建失败')
      handleError(errorMessage)
      return
    }

    // 设置连接超时（增加到10秒，给后端更多时间建立连接）
    connectionTimeout.value = setTimeout(() => {
      if (ws.value && ws.value.readyState === EventSource.CONNECTING) {
        console.warn('⏰ ETF报价SSE连接超时')
        ws.value.close()
        wsConnected.value = false
        loading.value = false
        const errorMessage = new Error('ETF报价SSE连接超时')
        handleError(errorMessage)
        // 触发重连
        retry()
      }
    }, 10000) // 10秒超时（给后端更多时间建立连接）

    ws.value.onopen = () => {
      if (connectionTimeout.value) {
        clearTimeout(connectionTimeout.value)
        connectionTimeout.value = null
      }
      wsConnected.value = true
      loading.value = false
      error.value = null
      reconnectAttempts.value = 0
      
      // 保存当前连接的symbol和market
      connectedSymbol.value = symbol
      connectedMarket.value = market
    }

    // 监听默认的 message 事件
    ws.value.onmessage = (event) => {
      try {
        // SSE消息格式可能是 "data: {...}\n\n"，需要去掉 "data: " 前缀
        let dataStr = event.data
        if (typeof dataStr === 'string' && dataStr.startsWith('data: ')) {
          dataStr = dataStr.substring(6).trim()
        }
        
        const raw = JSON.parse(dataStr)
        
        // 支持多种消息结构：{type:'quote', data:{...}} 或 直接 {...}
        const payload = raw && typeof raw === 'object'
          ? (raw.type === 'quote' && raw.data ? raw.data : raw)
          : null
        
        // 检查是否是错误消息
        if (payload && payload.type === 'error') {
          console.error('[ETF-SSE] 收到错误消息:', payload.message || payload.error)
          handleError(new Error(payload.message || payload.error || 'ETF报价获取失败'))
          return
        }
        
        if (payload && (payload.symbol || payload.last || payload.lastPrice || payload.last_price)) {
          // 优先使用 last_price（与后端统一），兼容 lastPrice 和 last
          const lastPriceRaw = payload.last_price ?? payload.lastPrice ?? payload.last ?? 0
          const prevCloseRaw = payload.pre_close ?? payload.prevClose ?? payload.preClose ?? 0
          const turnoverRaw = payload.turnover ?? payload.amount ?? 0
          const updateTime = payload.updateTime ?? payload.timestamp ?? payload.time ?? new Date().toISOString()
          
          // 数值转换：确保正确处理数字类型（包括0值）
          const lastNum = typeof lastPriceRaw === 'string' 
            ? (isNaN(parseFloat(lastPriceRaw)) ? 0 : parseFloat(lastPriceRaw))
            : (typeof lastPriceRaw === 'number' ? lastPriceRaw : 0)
          const prevCloseNum = typeof prevCloseRaw === 'string'
            ? (isNaN(parseFloat(prevCloseRaw)) ? 0 : parseFloat(prevCloseRaw))
            : (typeof prevCloseRaw === 'number' ? prevCloseRaw : 0)
          const turnoverNum = typeof turnoverRaw === 'string'
            ? (isNaN(parseFloat(turnoverRaw)) ? 0 : parseFloat(turnoverRaw))
            : (typeof turnoverRaw === 'number' ? turnoverRaw : 0)

          // 转换为统一格式（同时包含 lastPrice/prevClose 和 last_price/pre_close，确保兼容性）
          const newQuoteData = {
            symbol: payload.symbol || symbol,
            name: payload.name || name || payload.symbol || symbol || '',
            market: payload.market || market,
            // 同时提供两种字段名，确保兼容性
            lastPrice: lastNum,
            last_price: lastNum, // 添加 last_price 字段，确保兼容
            last: lastNum, // 添加 last 字段，确保兼容
            change: lastNum && prevCloseNum ? lastNum - prevCloseNum : 0,
            changePercent: lastNum && prevCloseNum ? ((lastNum - prevCloseNum) / prevCloseNum) * 100 : 0,
            open: typeof payload.open === 'number' ? payload.open : (typeof payload.open === 'string' ? parseFloat(payload.open) || 0 : 0),
            open_price: typeof payload.open === 'number' ? payload.open : (typeof payload.open === 'string' ? parseFloat(payload.open) || 0 : 0), // 添加 open_price 字段，确保兼容
            high: typeof payload.high === 'number' ? payload.high : (typeof payload.high === 'string' ? parseFloat(payload.high) || 0 : 0),
            high_price: typeof payload.high === 'number' ? payload.high : (typeof payload.high === 'string' ? parseFloat(payload.high) || 0 : 0), // 添加 high_price 字段，确保兼容
            low: typeof payload.low === 'number' ? payload.low : (typeof payload.low === 'string' ? parseFloat(payload.low) || 0 : 0),
            low_price: typeof payload.low === 'number' ? payload.low : (typeof payload.low === 'string' ? parseFloat(payload.low) || 0 : 0), // 添加 low_price 字段，确保兼容
            prevClose: prevCloseNum,
            pre_close: prevCloseNum, // 添加 pre_close 字段，确保兼容
            preClosePrice: prevCloseNum, // 添加 preClosePrice 字段，确保兼容
            prevClosePrice: prevCloseNum, // 添加 prevClosePrice 字段，确保兼容
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            amount: turnoverNum, // 添加 amount 字段，确保兼容
            turnover: turnoverNum,
            timestamp: updateTime, // 添加 timestamp 字段，确保兼容
            updateTime
          }
          
          // 更新数据 - 使用对象展开确保响应式更新
          quoteData.value = { ...newQuoteData }
          
          loading.value = false
          error.value = null
        } else if (raw && raw.type === 'error') {
          console.error('ETF报价SSE错误消息:', raw.message || raw.error)
          handleError(new Error(raw.message || raw.error || 'ETF报价获取失败'))
        } else if (payload && !payload.symbol && !payload.last && !payload.lastPrice && !payload.last_price) {
          // 如果payload存在但没有有效数据，可能是空响应
          console.warn('[ETF-SSE] 收到空数据响应，可能标的不存在或数据源暂时无法获取')
          // 不清除已有数据，但清除loading状态
          loading.value = false
          // 如果之前没有数据，设置错误提示
          if (!quoteData.value || (quoteData.value.lastPrice === 0 && quoteData.value.last_price === 0 && quoteData.value.last === 0)) {
            error.value = '无法获取ETF报价数据，标的可能不存在或数据源暂时无法获取'
          }
        }
      } catch (error) {
        console.error('Error parsing ETF SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    ws.value.addEventListener('quote', (event: any) => {
      try {
        // SSE消息格式可能是 "data: {...}\n\n"，需要去掉 "data: " 前缀
        let dataStr = event.data
        if (typeof dataStr === 'string' && dataStr.startsWith('data: ')) {
          dataStr = dataStr.substring(6).trim()
        }
        
        const raw = JSON.parse(dataStr)
        const payload = raw && typeof raw === 'object'
          ? (raw.type === 'quote' && raw.data ? raw.data : raw)
          : null
        
        if (payload && (payload.symbol || payload.last || payload.lastPrice || payload.last_price)) {
          // 优先使用 last_price（与后端统一），兼容 lastPrice 和 last
          const lastPriceRaw = payload.last_price ?? payload.lastPrice ?? payload.last ?? 0
          // 优先使用 pre_close（与后端统一），兼容 prevClose 和 preClose
          const prevCloseRaw = payload.pre_close ?? payload.prevClose ?? payload.preClose ?? 0
          const turnoverRaw = payload.turnover ?? payload.amount ?? 0
          const updateTime = payload.updateTime ?? payload.timestamp ?? payload.time ?? new Date().toISOString()
          const lastNum = typeof lastPriceRaw === 'string' ? parseFloat(lastPriceRaw) || 0 : lastPriceRaw || 0
          const prevCloseNum = typeof prevCloseRaw === 'string' ? parseFloat(prevCloseRaw) || 0 : prevCloseRaw || 0
          const turnoverNum = typeof turnoverRaw === 'string' ? parseFloat(turnoverRaw) || 0 : turnoverRaw || 0

          const newQuoteData = {
            symbol: payload.symbol,
            name: payload.name || name || payload.symbol || '',
            market: payload.market,
            // 同时提供两种字段名，确保兼容性
            lastPrice: lastNum,
            last_price: lastNum, // 添加 last_price 字段，确保兼容
            last: lastNum, // 添加 last 字段，确保兼容
            change: lastNum && prevCloseNum ? lastNum - prevCloseNum : 0,
            changePercent: lastNum && prevCloseNum ? ((lastNum - prevCloseNum) / prevCloseNum) * 100 : 0,
            open: payload.open ?? 0,
            open_price: payload.open ?? 0, // 添加 open_price 字段，确保兼容
            high: payload.high ?? 0,
            high_price: payload.high ?? 0, // 添加 high_price 字段，确保兼容
            low: payload.low ?? 0,
            low_price: payload.low ?? 0, // 添加 low_price 字段，确保兼容
            prevClose: prevCloseNum,
            pre_close: prevCloseNum, // 添加 pre_close 字段，确保兼容
            preClosePrice: prevCloseNum, // 添加 preClosePrice 字段，确保兼容
            prevClosePrice: prevCloseNum, // 添加 prevClosePrice 字段，确保兼容
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            amount: turnoverNum, // 添加 amount 字段，确保兼容
            turnover: turnoverNum,
            timestamp: updateTime, // 添加 timestamp 字段，确保兼容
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
    
    // 清除连接的symbol和market记录
    connectedSymbol.value = null
    connectedMarket.value = null
    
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

  // 更新参数（添加防抖，避免频繁切换）
  let updateParamsTimer: ReturnType<typeof setTimeout> | null = null
  
  const updateParams = (newSymbol?: string, newMarket?: 'SH' | 'SZ', newName?: string) => {
    // 清除之前的防抖定时器
    if (updateParamsTimer) {
      clearTimeout(updateParamsTimer)
      updateParamsTimer = null
    }
    
    // 防抖：延迟处理，避免频繁切换
    updateParamsTimer = setTimeout(() => {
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
      
      updateParamsTimer = null
    }, 200) // 200ms防抖，避免频繁切换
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
    // 清理防抖定时器
    if (updateParamsTimer) {
      clearTimeout(updateParamsTimer)
      updateParamsTimer = null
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