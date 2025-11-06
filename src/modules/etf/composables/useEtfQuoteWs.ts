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
  const ws = ref<WebSocket | null>(null)
  const reconnectAttempts = ref(0)
  const maxReconnectAttempts = 5
  const reconnectInterval = 3000
  const connectionTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

  // 获取当前symbol和market的getter
  const getCurrentSymbol = () => symbolRef.value
  const getCurrentMarket = () => marketRef.value

  // WebSocket连接
  const connect = () => {
    const symbol = getCurrentSymbol()
    const market = getCurrentMarket()
    
    // 更严格的参数验证：确保symbol和market都是有效的非空字符串
    if (!symbol || !market || 
        symbol === '' || market === '' || 
        !symbol.trim() || !market.trim()) {
      console.warn('❌ ETF报价WebSocket连接失败：symbol 或 market 参数无效', { symbol, market })
      handleError(new Error('参数无效，无法建立WebSocket连接'))
      return
    }

    if (ws.value && ws.value.readyState === WebSocket.OPEN) {
      return
    }

    loading.value = true
    error.value = null

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    const wsUrl = `${protocol}//${host}/api/etf/ws/quote?symbol=${symbol}&market=${market}`
    
    try {
      ws.value = new WebSocket(wsUrl)
    } catch (error) {
      console.error('创建ETF报价WebSocket连接失败:', error)
      const errorMessage = new Error('ETF报价WebSocket连接创建失败')
      handleError(errorMessage)
      return
    }

    // 设置连接超时
    connectionTimeout.value = setTimeout(() => {
      if (ws.value && ws.value.readyState === WebSocket.CONNECTING) {
        console.warn('ETF报价WebSocket连接超时')
        ws.value.close()
        wsConnected.value = false
        loading.value = false
        const errorMessage = new Error('ETF报价WebSocket连接超时')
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

    ws.value.onmessage = (event) => {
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

    ws.value.onerror = (error) => {
      console.error('ETF报价WebSocket error for', symbol, market, ':', error)
      handleError(new Error('ETF报价WebSocket连接错误'))
    }

    ws.value.onclose = (event) => {
      if (connectionTimeout.value) {
        clearTimeout(connectionTimeout.value)
        connectionTimeout.value = null
      }
      
      wsConnected.value = false
      loading.value = false

      if (event.code === 1006) { // 1006是异常关闭，可能是后端未实现
        console.warn('ETF报价WebSocket连接失败，可能是因为后端未实现WebSocket端点。')
      }

      // 自动重连逻辑
      if (reconnectAttempts.value < maxReconnectAttempts) {
        reconnectAttempts.value++
        setTimeout(() => {
          connect()
        }, reconnectInterval)
      } else {
        console.warn('ETF报价WebSocket重连次数已达上限，停止重连')
        const errorMessage = new Error('ETF报价WebSocket重连失败')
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
      // 检查WebSocket状态，避免在连接建立前关闭时出错
      try {
        // 只有在非CLOSED状态下才尝试关闭
        if (ws.value.readyState !== WebSocket.CLOSED && ws.value.readyState !== WebSocket.CLOSING) {
          // 移除所有事件监听器，避免在关闭过程中触发错误
          ws.value.onopen = null
          ws.value.onmessage = null
          ws.value.onerror = null
          ws.value.onclose = null
          
          // 安全关闭连接
          if (ws.value.readyState === WebSocket.CONNECTING || ws.value.readyState === WebSocket.OPEN) {
            ws.value.close()
          }
        }
      } catch (e) {
        // 忽略关闭时的错误（可能连接已经关闭）
      }
      ws.value = null
    }
    wsConnected.value = false
    loading.value = false
    reconnectAttempts.value = 0
  }

  // 重试连接
  const retry = () => {
    disconnect()
    reconnectAttempts.value = 0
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