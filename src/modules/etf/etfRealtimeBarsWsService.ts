import { WebSocketStatus } from '@/core/types/shared'
import type { Schemas } from '@/types/generated/api-types'

export interface EtfWebSocketCallbacks {
  onBarsUpdate?: (bars: Schemas.Bar[], name?: string) => void
  onError?: (error: Error) => void
  onConnect?: () => void
  onDisconnect?: () => void
}

class EtfRealtimeBarsWsService {
  private eventSource: EventSource | null = null
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: EtfWebSocketCallbacks = {}
  private fallbackToHttp = false
  // 保存当前连接的参数，用于检测参数变化
  private symbol: string = ''
  private market: 'SH' | 'SZ' = 'SH'
  private category: string = '1m'
  private limit: number = 100

  async connect(symbol: string, market: 'SH' | 'SZ', category: string = '1m', limit: number = 100, callbacks: EtfWebSocketCallbacks = {}) {
    if (!symbol || !market || symbol === 'null' || !symbol.trim() || !market.trim()) {
      // 参数无效，跳过连接
      return
    }

    this.callbacks = callbacks
    this.fallbackToHttp = false

    // 如果已经有连接，检查参数是否变化（symbol、market、category或limit）
    // 如果参数变化，需要先断开旧连接，再建立新连接
    if (this.eventSource && (this.status === WebSocketStatus.CONNECTED || this.status === WebSocketStatus.CONNECTING)) {
      const paramsChanged = this.symbol !== symbol || 
                           this.market !== market || 
                           this.category !== category || 
                           this.limit !== limit
      if (paramsChanged) {
        // 参数变化，先断开旧连接（安全关闭）
        this.disconnect()
        // 等待一小段时间，确保旧连接完全关闭
        await new Promise(resolve => setTimeout(resolve, 100))
      } else if (this.status === WebSocketStatus.CONNECTED) {
        // 参数相同且已连接，直接返回
        return
      } else if (this.status === WebSocketStatus.CONNECTING) {
        // 参数相同但正在连接中，等待连接完成或超时
        return
      }
    }

    // 保存当前连接参数
    this.symbol = symbol
    this.market = market
    this.category = category
    this.limit = limit

    const protocol = window.location.protocol === 'https:' ? 'https://' : 'http://'
    const host = window.location.host
    const sseUrl = `${protocol}${host}/api/etf/sse/realtime-bars?symbol=${symbol}&market=${market}&category=${category}&limit=${limit}`
    
    this.status = WebSocketStatus.CONNECTING

    try {
      this.eventSource = new EventSource(sseUrl)
    } catch (error) {
      console.error('创建ETF SSE连接失败:', error)
      const errorMessage = new Error('ETF SSE连接创建失败')
      this.callbacks.onError?.(errorMessage)
      return
    }

    this.eventSource.onopen = () => {
      this.status = WebSocketStatus.CONNECTED
      this.fallbackToHttp = false
      this.callbacks.onConnect?.()
    }

    // 监听默认的 message 事件
    this.eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'realtime_bars' && data.data) {
          const bars: Schemas.Bar[] = data.data.bars || []
          const name = 'name' in data.data ? data.data.name : undefined
          this.callbacks.onBarsUpdate?.(bars, name)
        } else if (data.bars && Array.isArray(data.bars)) {
          // 直接是 bars 数组格式
          const bars: Schemas.Bar[] = data.bars
          const name = 'name' in data ? data.name : undefined
          this.callbacks.onBarsUpdate?.(bars, name)
        } else if (data.type === 'error') {
          console.error('ETF SSE错误消息:', data.message)
          this.callbacks.onError?.(new Error(data.message))
        }
      } catch (error) {
        console.error('Error parsing ETF SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    this.eventSource.addEventListener('realtime_bars', (event: any) => {
      try {
        const data = JSON.parse(event.data)
        if (data.bars && Array.isArray(data.bars)) {
          const bars: Schemas.Bar[] = data.bars
          const name = 'name' in data ? data.name : undefined
          this.callbacks.onBarsUpdate?.(bars, name)
        }
      } catch (error) {
        console.error('Error parsing ETF SSE realtime_bars event:', error)
      }
    })

    this.eventSource.onerror = (error) => {
      console.error('ETF SSE error for', symbol, market, ':', error)
      
      // 检查 EventSource 状态
      if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {
        this.fallbackToHttp = true
        // ETF SSE连接失败，系统将回退到HTTP轮询模式
        const errorMessage = new Error('ETF SSE连接失败，已回退到HTTP模式')
        this.callbacks.onError?.(errorMessage)
        this.disconnect()
      } else if (this.eventSource && this.eventSource.readyState === EventSource.CONNECTING) {
        const errorMessage = new Error('ETF SSE连接错误')
        this.callbacks.onError?.(errorMessage)
      }
    }

    // EventSource 自动处理重连，不需要手动实现
  }

  disconnect() {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    this.status = WebSocketStatus.DISCONNECTED
    // 清空连接参数
    this.symbol = ''
    this.market = 'SH'
    this.category = '1m'
    this.limit = 100
  }

  async subscribe(symbol: string, market: 'SH' | 'SZ', category: string = '1m', limit: number = 100, callbacks: EtfWebSocketCallbacks = {}) {
    return this.connect(symbol, market, category, limit, callbacks)
  }

  unsubscribe() {
    this.disconnect()
  }

  getStatus(): WebSocketStatus {
    if (this.eventSource) {
      switch (this.eventSource.readyState) {
        case EventSource.CONNECTING:
          return WebSocketStatus.CONNECTING
        case EventSource.OPEN:
          return WebSocketStatus.CONNECTED
        case EventSource.CLOSED:
          return WebSocketStatus.DISCONNECTED
        default:
          return WebSocketStatus.DISCONNECTED
      }
    }
    return this.status
  }

  isConnected(): boolean {
    return this.status === WebSocketStatus.CONNECTED
  }

  shouldFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 使用SSE URL
export const etfRealtimeBarsWsService = new EtfRealtimeBarsWsService()