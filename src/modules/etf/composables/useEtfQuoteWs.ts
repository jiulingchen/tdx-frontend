import { ref, onMounted, onBeforeUnmount } from 'vue'
import type { Schemas } from '@/types/generated/api-types'

export interface UseEtfQuoteWsOptions {
  symbol: string
  market: 'SH' | 'SZ'
  name?: string
  enabled?: boolean
}

export function useEtfQuoteWs(options: UseEtfQuoteWsOptions) {
  const { symbol, market, name = '', enabled = true } = options

  // 状态
  const quoteData = ref<Schemas['Quote'] & { name?: string }>({
    symbol,
    market,
    last: 0,
    open: 0,
    high: 0,
    low: 0,
    pre_close: 0,
    volume: '0',
    amount: 0,
    timestamp: new Date().toISOString(),
    name
  })
  
  const loading = ref(false)
  const error = ref<string | null>(null)
  const wsConnected = ref(false)
  const ws = ref<WebSocket | null>(null)
  const reconnectAttempts = ref(0)
  const maxReconnectAttempts = 5
  const reconnectInterval = 3000
  const connectionTimeout = ref<NodeJS.Timeout | null>(null)

  // WebSocket连接
  const connect = () => {
    if (!symbol || !market || symbol === 'null' || market === 'null' || !symbol.trim() || !market.trim()) {
      console.warn('❌ ETF报价WebSocket连接失败：symbol 或 market 参数无效', { symbol, market })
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
      console.error('❌ 创建ETF报价WebSocket连接失败:', error)
      const errorMessage = new Error('ETF报价WebSocket连接创建失败')
      handleError(errorMessage)
      return
    }

    // 设置连接超时
    connectionTimeout.value = setTimeout(() => {
      if (ws.value && ws.value.readyState === WebSocket.CONNECTING) {
        console.warn('⏰ ETF报价WebSocket连接超时')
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
      console.log('✅ ETF报价WebSocket连接已建立')
    }

    ws.value.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'quote' && data.data) {
          const quote = data.data
          quoteData.value = {
            ...quote,
            name: quote.name || name
          }
          loading.value = false
          error.value = null
        } else if (data.type === 'error') {
          console.error('ETF报价WebSocket错误消息:', data.message)
          handleError(new Error(data.message))
        }
      } catch (error) {
        console.error('Error parsing ETF报价WebSocket message:', error)
        console.error('Raw message data:', event.data)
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
        console.log(`ETF报价WebSocket重连中... (${reconnectAttempts.value}/${maxReconnectAttempts})`)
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
      ws.value.close()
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

  // 组件挂载时连接
  onMounted(() => {
    if (enabled) {
      connect()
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
    retry
  }
}
