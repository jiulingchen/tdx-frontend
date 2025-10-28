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
  private heartbeatInterval: number | null = null  // 心跳间隔
  private heartbeatTimeout: number | null = null  // 心跳超时

  constructor(url: string) {
    this.url = url
  }

  // 设置回调函数
  public setCallbacks(callbacks: WebSocketCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到WebSocket服务器
  public connect(symbol: string, market: string): void {
    // 参数验证：如果 symbol 或 market 为 null、undefined 或空字符串，则不连接
    if (!symbol || !market || symbol === 'null' || market === 'null') {
      console.warn('WebSocket连接失败：symbol 或 market 参数无效', { symbol, market })
      return
    }

    // 如果已回退到HTTP，则直接返回
    if (this.fallbackToHttp) {
      return
    }

    // 如果已经连接并且是同一个标的，直接返回
    if (this.ws && this.status === WebSocketStatus.CONNECTED && 
        this.symbol === symbol && this.market === market) {
      return
    }
    
    // 如果是不同的标的，先断开连接
    if (this.ws && (this.symbol !== symbol || this.market !== market)) {
      this.disconnect(false) // 不断开时不清空 symbol 和 market
    }

    this.symbol = symbol
    this.market = market
    this.status = WebSocketStatus.CONNECTING
    const fullUrl = `${this.url}?symbol=${symbol}&market=${market}`
    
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
      this.callbacks.onOpen?.()
      
      // 连接成功后，立即请求一次初始数据
      this.sendMessage({ 
        type: 'subscribe', 
        data: { symbol: this.symbol, market: this.market } 
      })
      
      // 启动心跳机制
      this.startHeartbeat()
    }

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data)
        
        // 处理心跳响应 - 清除心跳超时定时器
        if (message.type === 'heartbeat' || message.type === 'pong') {
          if (this.heartbeatTimeout) {
            clearTimeout(this.heartbeatTimeout)
            this.heartbeatTimeout = null
          }
          return
        }
        
        // 任何有效消息都清除心跳超时，因为连接是活动的
        if (this.heartbeatTimeout) {
          clearTimeout(this.heartbeatTimeout)
          this.heartbeatTimeout = null
        }
        
        // 处理报价数据更新
        if (message.type === 'quote' && message.data) {
          this.callbacks.onQuoteUpdate?.(message.data as Quote)
          return
        }
        
        // 处理直接的 quote 数据（没有 type 字段，整个消息就是 quote）
        const directQuote = message as any
        if (directQuote.symbol && directQuote.last !== undefined) {
          this.callbacks.onQuoteUpdate?.(directQuote as Quote)
          return
        }
        
        // 处理订阅确认消息
        if (message.type === 'subscribed' || message.type === 'subscription_confirmed') {
          return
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
      this.status = WebSocketStatus.DISCONNECTED
      this.callbacks.onClose?.()
      
      // 清理心跳机制
      this.stopHeartbeat()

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

  // 启动心跳机制
  private startHeartbeat(): void {
    this.stopHeartbeat() // 先清理之前的心跳
    
    this.heartbeatInterval = window.setInterval(() => {
      if (this.ws && this.status === WebSocketStatus.CONNECTED) {
        // 发送心跳消息
        this.sendMessage({ type: 'heartbeat', data: {} })
        
        // 设置心跳超时（延长到15秒，因为后端可能不会立即响应心跳）
        this.heartbeatTimeout = window.setTimeout(() => {
          console.warn('WebSocket heartbeat timeout, reconnecting...')
          // 只有在超时后才重连，并且检查连接状态
          if (this.ws && this.status === WebSocketStatus.CONNECTED) {
            this.reconnect()
          }
        }, 15000) // 15秒超时
      }
    }, 60000) // 每60秒发送一次心跳（降低频率）
  }

  // 停止心跳机制
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
    if (this.heartbeatTimeout) {
      clearTimeout(this.heartbeatTimeout)
      this.heartbeatTimeout = null
    }
  }

  // 重新连接
  private reconnect(): void {
    // 如果 symbol 或 market 为 null，则不应该重连
    if (!this.symbol || !this.market) {
      console.warn('WebSocket重连失败：symbol 或 market 为 null', { symbol: this.symbol, market: this.market })
      return
    }
    
    // 检查重连次数，如果超过最大重连次数，不再重连
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.warn('WebSocket已达到最大重连次数，停止重连')
      this.fallbackToHttp = true
      return
    }
    
    // 增加延迟避免频繁重连
    this.reconnectAttempts++
    setTimeout(() => {
      // 重连时不清空 symbol 和 market
      this.disconnect(false)
      this.connect(this.symbol!, this.market!)
    }, this.reconnectInterval)
  }

  // 断开WebSocket连接
  public disconnect(clearSymbol: boolean = false): void {
    // 清理心跳机制
    this.stopHeartbeat()
    
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.status = WebSocketStatus.DISCONNECTED
    
    // 只有在明确需要清空时才清空 symbol 和 market（例如组件卸载时）
    // 在重连场景下，需要保留这些值
    if (clearSymbol) {
      this.symbol = null
      this.market = null
    }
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
// 使用代理地址，让Vite开发服务器处理WebSocket代理
const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
const wsUrl = import.meta.env.VITE_WEBSOCKET_URL || `${wsProtocol}//${window.location.host}/api/market/ws/quote`
export const marketWebSocketService = new MarketWebSocketService(wsUrl)