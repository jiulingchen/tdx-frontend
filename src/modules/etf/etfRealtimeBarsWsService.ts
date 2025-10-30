import { WebSocketStatus } from '@/modules/market/websocketService'
import type { Schemas } from '@/types/generated/api-types'

export interface EtfWebSocketCallbacks {
  onBarsUpdate?: (bars: Schemas['Bar'][], name?: string) => void
  onError?: (error: Error) => void
  onConnect?: () => void
  onDisconnect?: () => void
}

class EtfRealtimeBarsWsService {
  private ws: WebSocket | null = null
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: EtfWebSocketCallbacks = {}
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectInterval = 3000
  private connectionTimeout: NodeJS.Timeout | null = null
  private fallbackToHttp = false

  connect(symbol: string, market: 'SH' | 'SZ', category: string = '1m', limit: number = 100, callbacks: EtfWebSocketCallbacks = {}) {
    if (!symbol || !market || symbol === 'null' || market === 'null' || !symbol.trim() || !market.trim()) {
      console.warn('❌ ETF WebSocket连接失败：symbol 或 market 参数无效', { symbol, market })
      return
    }

    this.callbacks = callbacks
    this.fallbackToHttp = false

    if (this.ws && this.status === WebSocketStatus.CONNECTED) {
      this.disconnect()
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    const wsUrl = `${protocol}//${host}/api/etf/ws/realtime-bars?symbol=${symbol}&market=${market}&category=${category}&limit=${limit}`
    
    this.status = WebSocketStatus.CONNECTING

    try {
      this.ws = new WebSocket(wsUrl)
    } catch (error) {
      console.error('❌ 创建ETF WebSocket连接失败:', error)
      const errorMessage = new Error('ETF WebSocket连接创建失败')
      this.callbacks.onError?.(errorMessage)
      return
    }

    // 设置连接超时
    this.connectionTimeout = setTimeout(() => {
      if (this.ws && this.status === WebSocketStatus.CONNECTING) {
        console.warn('⏰ ETF WebSocket连接超时')
        this.ws.close()
        this.fallbackToHttp = true
        console.warn('ETF WebSocket connection failed, falling back to HTTP')
        const errorMessage = new Error('ETF WebSocket连接超时，已回退到HTTP模式')
        this.callbacks.onError?.(errorMessage)
      }
    }, 5000) // 5秒超时

    this.ws.onopen = () => {
      if (this.connectionTimeout) {
        clearTimeout(this.connectionTimeout)
        this.connectionTimeout = null
      }
      this.status = WebSocketStatus.CONNECTED
      this.reconnectAttempts = 0
      this.fallbackToHttp = false
      console.log('✅ ETF WebSocket连接已建立')
      this.callbacks.onConnect?.()
    }

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'realtime_bars' && data.data) {
          const bars = data.data.bars || []
          const name = 'name' in data.data ? data.data.name : undefined
          this.callbacks.onBarsUpdate?.(bars, name)
        } else if (data.type === 'error') {
          console.error('ETF WebSocket错误消息:', data.message)
          this.callbacks.onError?.(new Error(data.message))
        }
      } catch (error) {
        console.error('Error parsing ETF WebSocket message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    this.ws.onerror = (error) => {
      console.error('ETF WebSocket error for', symbol, market, ':', error)
      this.callbacks.onError?.(new Error('ETF WebSocket连接错误'))
    }

    this.ws.onclose = (event) => {
      if (this.connectionTimeout) {
        clearTimeout(this.connectionTimeout)
        this.connectionTimeout = null
      }
      
      this.status = WebSocketStatus.DISCONNECTED
      this.callbacks.onDisconnect?.()

      if (event.code === 1006 && !this.fallbackToHttp) { // 1006是异常关闭，可能是后端未实现
        console.warn('ETF WebSocket连接失败，可能是因为后端未实现WebSocket端点。系统将回退到HTTP轮询模式。')
      }

      // 自动重连逻辑
      if (!this.fallbackToHttp && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++
        console.log(`ETF WebSocket重连中... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
        setTimeout(() => {
          this.connect(symbol, market, category, limit, this.callbacks)
        }, this.reconnectInterval)
      } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.warn('ETF WebSocket重连次数已达上限，停止重连')
        this.fallbackToHttp = true
        const errorMessage = new Error('ETF WebSocket重连失败，已回退到HTTP模式')
        this.callbacks.onError?.(errorMessage)
      }
    }
  }

  disconnect() {
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout)
      this.connectionTimeout = null
    }

    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.status = WebSocketStatus.DISCONNECTED
    this.reconnectAttempts = 0
  }

  subscribe(symbol: string, market: 'SH' | 'SZ', category: string = '1m', limit: number = 100, callbacks: EtfWebSocketCallbacks = {}) {
    this.connect(symbol, market, category, limit, callbacks)
  }

  unsubscribe() {
    this.disconnect()
  }

  getStatus(): WebSocketStatus {
    return this.status
  }

  isConnected(): boolean {
    return this.status === WebSocketStatus.CONNECTED
  }

  shouldFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

export const etfRealtimeBarsWsService = new EtfRealtimeBarsWsService()
