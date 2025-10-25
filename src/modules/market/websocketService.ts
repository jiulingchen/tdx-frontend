import type { Schemas } from '../../types/generated/api-types'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

// WebSocket连接状态枚举
export enum WebSocketStatus {
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  ERROR = 'ERROR'
}

// WebSocket消息类型
export interface WebSocketMessage {
  type: string
  data: any
}

// WebSocket事件回调接口
export interface WebSocketCallbacks {
  onQuoteUpdate?: (quote: Quote) => void
  onOpen?: () => void
  onClose?: () => void
  onError?: (error: Error) => void
}

// WebSocket服务类
export class MarketWebSocketService {
  private ws: WebSocket | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectInterval: number = 3000
  private callbacks: WebSocketCallbacks = {}
  private symbol: string | null = null
  private market: string | null = null
  private fallbackToHttp: boolean = false  // 添加回退标志

  constructor(url: string) {
    this.url = url
  }

  // 设置回调函数
  public setCallbacks(callbacks: WebSocketCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到WebSocket服务器
  public connect(symbol: string, market: string): void {
    // 如果已回退到HTTP，则直接返回
    if (this.fallbackToHttp) {
      console.log('Already fallback to HTTP, skipping WebSocket connection')
      return
    }

    // 如果已经连接并且是同一个标的，直接返回
    if (this.ws && this.status === WebSocketStatus.CONNECTED && 
        this.symbol === symbol && this.market === market) {
      console.log(`Already connected to ${symbol} (${market}), skipping connection`)
      return
    }
    
    // 如果是不同的标的，先断开连接
    if (this.ws && (this.symbol !== symbol || this.market !== market)) {
      console.log(`Disconnecting from previous WebSocket connection for ${this.symbol} (${this.market})`)
      this.disconnect()
    }

    this.symbol = symbol
    this.market = market
    this.status = WebSocketStatus.CONNECTING
    const fullUrl = `${this.url}?symbol=${symbol}&market=${market}`
    console.log(`Connecting to WebSocket: ${fullUrl}`)
    
    try {
      this.ws = new WebSocket(fullUrl)
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
      const errorMessage = new Error('WebSocket连接创建失败')
      this.callbacks.onError?.(errorMessage)
      return
    }

    this.ws.onopen = () => {
      this.status = WebSocketStatus.CONNECTED
      this.reconnectAttempts = 0
      console.log(`WebSocket connection established for ${symbol} (${market})`)
      this.callbacks.onOpen?.()
    }

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data)
        // console.log('WebSocket message received:', message)
        if (message.type === 'quote' && message.data) {
          // console.log('Processing quote update:', message.data)
          this.callbacks.onQuoteUpdate?.(message.data as Quote)
        } else {
          // console.log('Unknown message type or missing data:', message)
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    this.ws.onerror = (error) => {
      this.status = WebSocketStatus.ERROR
      console.error('WebSocket error for', symbol, market, ':', error)
      
      // 检查是否是开发环境
      const isDevelopment = import.meta.env.DEV
      if (isDevelopment) {
        console.warn('WebSocket连接失败，可能是因为后端未实现WebSocket端点。系统将回退到HTTP轮询模式。')
      }
      
      const errorMessage = new Error('WebSocket连接错误')
      this.callbacks.onError?.(errorMessage)
      
      // 如果是第一次连接失败，尝试回退到HTTP
      if (this.reconnectAttempts === 0) {
        this.fallbackToHttp = true
        const fallbackError = new Error('WebSocket连接失败，已回退到HTTP轮询模式')
        this.callbacks.onError?.(fallbackError)
      }
    }

    this.ws.onclose = () => {
      console.log(`WebSocket connection closed for ${this.symbol} (${this.market})`)
      this.status = WebSocketStatus.DISCONNECTED
      this.callbacks.onClose?.()

      // 尝试重连
      if (this.reconnectAttempts < this.maxReconnectAttempts && !this.fallbackToHttp) {
        this.reconnectAttempts++
        setTimeout(() => {
          if (this.symbol && this.market) {
            this.connect(this.symbol, this.market)
          }
        }, this.reconnectInterval)
      } else if (!this.fallbackToHttp) {
        // 重连次数用尽，回退到HTTP
        this.fallbackToHttp = true
        const fallbackError = new Error('WebSocket连接失败，已回退到HTTP轮询模式')
        this.callbacks.onError?.(fallbackError)
      }
    }
  }

  // 断开WebSocket连接
  public disconnect(): void {
    if (this.ws) {
      console.log(`Closing WebSocket connection for ${this.symbol} (${this.market})`)
      this.ws.close()
      this.ws = null
    }
    this.status = WebSocketStatus.DISCONNECTED
    this.symbol = null
    this.market = null
    // 重置回退标志，允许重新尝试WebSocket连接
    // this.fallbackToHttp = false
  }

  // 获取当前连接状态
  public getStatus(): WebSocketStatus {
    return this.status
  }

  // 发送消息到服务器
  public sendMessage(message: WebSocketMessage): void {
    if (this.ws && this.status === WebSocketStatus.CONNECTED) {
      this.ws.send(JSON.stringify(message))
    } else {
      console.warn('WebSocket is not connected. Cannot send message.')
    }
  }
  
  // 检查是否已回退到HTTP
  public isFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 创建WebSocket服务实例
const wsUrl = import.meta.env.VITE_WEBSOCKET_URL || 'ws://localhost:8000/api/market/ws/quote'
console.log(`Creating MarketWebSocketService with URL: ${wsUrl}`)
export const marketWebSocketService = new MarketWebSocketService(wsUrl)