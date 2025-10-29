// 可转债实时K线WebSocket服务
import type { Schemas } from '../../types/generated/api-types'

type Bar = Schemas.Bar

export enum WebSocketStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
  RECONNECTING = 'RECONNECTING'
}

export interface WebSocketMessage {
  type: 'bars' | 'error' | 'ping' | 'pong'
  data?: any
}

export interface CbRealtimeBarsWsCallbacks {
  onBarsUpdate?: (bars: Bar[], name?: string) => void
  onError?: (error: Error) => void
  onOpen?: () => void
  onClose?: () => void
}

// 可转债实时K线WebSocket服务类
export class CbRealtimeBarsWsService {
  private ws: WebSocket | null = null
  private url = ''
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private symbol: string = ''
  private market: string = ''
  private period: string = '1m'
  private limit: number = 200
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectInterval = 3000
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private connectionTimeout: ReturnType<typeof setTimeout> | null = null
  private fallbackToHttp = false
  private callbacks: CbRealtimeBarsWsCallbacks = {}
  
  constructor(baseUrl?: string) {
    // 使用传入的baseUrl或默认值
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    this.url = baseUrl || `${wsProtocol}//${window.location.host}/api/cb/ws/realtime-bars`
  }

  public setCallbacks(callbacks: CbRealtimeBarsWsCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到WebSocket服务器
  public connect(symbol: string, market: string, period: string = '1m', limit: number = 200): void {
    
    // 参数验证：如果 symbol 或 market 为空，则不连接
    if (!symbol || !market || symbol === 'null' || market === 'null' || !symbol.trim() || !market.trim()) {
      console.warn('可转债WebSocket连接失败：symbol 或 market 参数无效', { symbol, market })
      return
    }
    
    // 如果之前设置过fallbackToHttp，尝试重置它（重新尝试WebSocket）
    if (this.fallbackToHttp) {
      this.fallbackToHttp = false
    }

    // 如果已经连接并且是同一个标的和周期，直接返回
    if (this.ws && this.status === WebSocketStatus.CONNECTED && 
        this.symbol === symbol && this.market === market && this.period === period && this.limit === limit) {
      return
    }
    
    // 如果是不同的标的或周期，先断开连接
    if (this.ws && (this.symbol !== symbol || this.market !== market || this.period !== period || this.limit !== limit)) {
      this.disconnect()
    }

    this.symbol = symbol
    this.market = market
    this.period = period
    this.limit = limit
    this.status = WebSocketStatus.CONNECTING
    const fullUrl = `${this.url}?symbol=${symbol}&market=${market}&category=${period}&limit=${limit}`
    
    
    // 清除之前的超时定时器
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout)
      this.connectionTimeout = null
    }
    
    try {
      this.ws = new WebSocket(fullUrl)
    
    // 设置连接超时
    this.connectionTimeout = setTimeout(() => {
      if (this.ws && this.status === WebSocketStatus.CONNECTING) {
        console.warn('WebSocket connection timeout, closing connection')
        this.ws.close()
        this.fallbackToHttp = true
        console.warn('WebSocket connection failed, falling back to HTTP')
        const errorMessage = new Error('WebSocket连接超时，已回退到HTTP模式')
        this.callbacks.onError?.(errorMessage)
      }
    }, 5000) // 5秒超时
    
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
      const errorMessage = new Error('WebSocket连接创建失败')
      this.callbacks.onError?.(errorMessage)
      return
    }

    this.ws.onopen = () => {
      if (this.connectionTimeout) {
        clearTimeout(this.connectionTimeout)
        this.connectionTimeout = null
      }
      this.status = WebSocketStatus.CONNECTED
      this.reconnectAttempts = 0
      this.fallbackToHttp = false
      this.callbacks.onOpen?.()
    }

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        
        // 后端返回的消息格式：{symbol, market, category, count, bars, name, ...}
        // 可能没有type字段，需要直接检查是否有bars字段
        let barsToUpdate: Bar[] | null = null
        // 提取name字段：如果字段存在（即使是null），也传递；如果字段不存在，传递undefined
        const name = 'name' in data ? data.name : undefined
        
        if (data.bars && Array.isArray(data.bars)) {
          // 后端返回格式：{bars: [...], name: "xxx"}
          barsToUpdate = data.bars
        } else if (data.type === 'bars' && data.data && Array.isArray(data.data)) {
          // 标准格式：{type: 'bars', data: [...]}
          barsToUpdate = data.data
        } else if (Array.isArray(data)) {
          // 直接是数组格式
          barsToUpdate = data
        } else if (data.type === 'error') {
          const errorMessage = new Error(data.data?.message || 'WebSocket错误')
          this.callbacks.onError?.(errorMessage)
          return
        }
        
        if (barsToUpdate) {
          this.callbacks.onBarsUpdate?.(barsToUpdate as Bar[], name)
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    this.ws.onerror = (error) => {
      if (this.connectionTimeout) {
        clearTimeout(this.connectionTimeout)
        this.connectionTimeout = null
      }
      this.status = WebSocketStatus.ERROR
      console.error('WebSocket error:', error)
      // 不要在这里设置fallbackToHttp，让onclose处理
    }

    this.ws.onclose = (event) => {
      if (this.connectionTimeout) {
        clearTimeout(this.connectionTimeout)
        this.connectionTimeout = null
      }
      this.status = WebSocketStatus.DISCONNECTED
      this.callbacks.onClose?.()
      
      // 如果是手动关闭或正常关闭，不尝试重连
      if (event.code === 1000) {
        return
      }
      
      // 尝试重连
      if (!this.fallbackToHttp && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++
        this.reconnect()
      } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        this.fallbackToHttp = true
        console.warn('WebSocket reconnection failed, falling back to HTTP')
        const errorMessage = new Error('WebSocket连接失败，已回退到HTTP模式')
        this.callbacks.onError?.(errorMessage)
      }
    }
  }

  // 重连
  private reconnect(): void {
    // 检查symbol和market是否有效
    if (!this.symbol || !this.market || this.symbol.trim() === '' || this.market.trim() === '') {
      console.warn('WebSocket重连失败：symbol 或 market 无效', { symbol: this.symbol, market: this.market })
      this.fallbackToHttp = true
      const errorMessage = new Error('WebSocket重连失败，已回退到HTTP模式')
      this.callbacks.onError?.(errorMessage)
      return
    }
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
    }
    
    this.status = WebSocketStatus.RECONNECTING
    this.reconnectTimer = setTimeout(() => {
      this.connect(this.symbol, this.market, this.period, this.limit)
    }, this.reconnectInterval)
  }

  // 断开连接
  public disconnect(clearSymbol: boolean = false): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    
    if (this.connectionTimeout) {
      clearTimeout(this.connectionTimeout)
      this.connectionTimeout = null
    }
    
    // 如果是要清空symbol（组件卸载），设置fallbackToHttp标志，防止重连
    if (clearSymbol) {
      this.fallbackToHttp = true
    }
    
    if (this.ws) {
      this.ws.close(1000) // 使用1000作为关闭代码，表示正常关闭
      this.ws = null
    }
    
    this.status = WebSocketStatus.DISCONNECTED
    this.reconnectAttempts = 0
    
    // 只有在明确需要清空时才清空 symbol 和 market（例如组件卸载时）
    if (clearSymbol) {
      this.symbol = ''
      this.market = ''
      this.period = '1m'
    }
  }

  // 获取连接状态
  public getStatus(): WebSocketStatus {
    return this.status
  }

  // 获取是否已回退到HTTP
  public isFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 创建单例实例
export const cbRealtimeBarsWsService = new CbRealtimeBarsWsService()
