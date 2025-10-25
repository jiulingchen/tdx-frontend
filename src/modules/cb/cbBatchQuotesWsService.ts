import type { ConvertibleBondQuote } from './types/cbTypes'
// 引入适配器
import { adaptCbQuote } from './adapters/cbQuoteAdapter'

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
export interface CbBatchQuotesWsCallbacks {
  onQuotesUpdate?: (quotes: Record<string, ConvertibleBondQuote>) => void
  onOpen?: () => void
  onClose?: () => void
  onError?: (error: Error) => void
}

// 可转债批量行情WebSocket服务类
export class CbBatchQuotesWsService {
  private ws: WebSocket | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private reconnectAttempts: number = 0
  private maxReconnectAttempts: number = 5
  private reconnectInterval: number = 3000
  private callbacks: CbBatchQuotesWsCallbacks = {}
  private symbols: string[] = []
  private fallbackToHttp: boolean = false

  constructor(url: string) {
    this.url = url
  }

  // 设置回调函数
  public setCallbacks(callbacks: CbBatchQuotesWsCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到WebSocket服务器
  public connect(symbols: string[]): void {
    // 如果已回退到HTTP，则直接返回
    if (this.fallbackToHttp) {
      console.log('Already fallback to HTTP, skipping WebSocket connection')
      return
    }

    // 如果已经连接并且是相同的标的列表，直接返回
    if (this.ws && this.status === WebSocketStatus.CONNECTED && 
        JSON.stringify(this.symbols.sort()) === JSON.stringify(symbols.sort())) {
      console.log(`Already connected to symbols: ${symbols.join(',')}, skipping connection`)
      return
    }
    
    // 如果是不同的标的列表，先断开连接
    if (this.ws && JSON.stringify(this.symbols.sort()) !== JSON.stringify(symbols.sort())) {
      console.log(`Disconnecting from previous WebSocket connection for symbols: ${this.symbols.join(',')}`)
      this.disconnect()
    }

    this.symbols = [...symbols]
    this.status = WebSocketStatus.CONNECTING
    const symbolsParam = symbols.join(',')
    const fullUrl = `${this.url}?symbols=${symbolsParam}`
    console.log(`Connecting to batch quotes WebSocket: ${fullUrl}`)
    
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
      console.log(`WebSocket connection established for symbols: ${symbols.join(',')}`)
      this.callbacks.onOpen?.()
    }

    this.ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data)
        console.log('Batch quotes WebSocket message received:', message)
        if (message.type === 'quotes' && message.data) {
          console.log('Processing quotes update:', message.data)
          // 使用适配器确保数据格式正确
          const adaptedQuotes: Record<string, ConvertibleBondQuote> = {}
          Object.keys(message.data).forEach(symbol => {
            adaptedQuotes[symbol] = adaptCbQuote(message.data[symbol])
          })
          this.callbacks.onQuotesUpdate?.(adaptedQuotes as Record<string, ConvertibleBondQuote>)
        } else {
          console.log('Unknown message type or missing data:', message)
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    this.ws.onerror = (error) => {
      this.status = WebSocketStatus.ERROR
      console.error('WebSocket error for symbols', symbols, ':', error)
      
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
      console.log(`WebSocket connection closed for symbols: ${this.symbols.join(',')}`)
      this.status = WebSocketStatus.DISCONNECTED
      this.callbacks.onClose?.()

      // 尝试重连
      if (this.reconnectAttempts < this.maxReconnectAttempts && !this.fallbackToHttp) {
        this.reconnectAttempts++
        setTimeout(() => {
          if (this.symbols.length > 0) {
            this.connect(this.symbols)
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
      console.log(`Closing WebSocket connection for symbols: ${this.symbols.join(',')}`)
      this.ws.close()
      this.ws = null
    }
    this.status = WebSocketStatus.DISCONNECTED
    this.symbols = []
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

// 创建可转债批量行情WebSocket服务实例
const cbBatchQuotesWsUrl = import.meta.env.VITE_CB_WEBSOCKET_URL_BATCH || 'ws://localhost:8000/api/cb/ws/quotes'
console.log(`Creating CbBatchQuotesWsService with URL: ${cbBatchQuotesWsUrl}`)
export const cbBatchQuotesWsService = new CbBatchQuotesWsService(cbBatchQuotesWsUrl)