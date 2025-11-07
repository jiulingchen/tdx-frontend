import type { Schemas } from '@/types/generated/api-types'
import { WebSocketStatus, type WebSocketMessage, type WebSocketCallbacks as BaseWebSocketCallbacks } from '@/core/types/shared'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

// 重新导出共享类型
export { WebSocketStatus, type WebSocketMessage }

// SSE事件回调接口
export interface WebSocketCallbacks extends BaseWebSocketCallbacks<Quote> {
  onQuoteUpdate?: (quote: Quote) => void
}

// SSE服务类（使用 EventSource）
export class MarketWebSocketService {
  private eventSource: EventSource | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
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

  // 连接到SSE服务器
  public connect(symbol: string, market: string): void {
    // 参数验证：确保 symbol 和 market 不为 null、undefined 或空字符串
    if (!symbol || !market || symbol === 'null' || market === 'null') {
      const errorMessage = new Error('SSE连接失败：symbol 或 market 参数无效')
      this.callbacks.onError?.(errorMessage)
      return
    }

    // 如果已回退到HTTP，则直接返回
    if (this.fallbackToHttp) {
      return
    }

    // 如果已经连接并且是同一个标的，直接返回
    if (this.eventSource && this.status === WebSocketStatus.CONNECTED && 
        this.symbol === symbol && this.market === market) {
      return
    }
    
    // 如果是不同的标的，先断开连接
    if (this.eventSource && (this.symbol !== symbol || this.market !== market)) {
      this.disconnect()
    }

    this.symbol = symbol
    this.market = market
    this.status = WebSocketStatus.CONNECTING
    
    // 将 WebSocket URL 转换为 SSE URL
    // ws://localhost:8000/api/stock/ws/quote -> http://localhost:8000/api/stock/sse/quote
    // 同时将 /api/market 替换为 /api/stock 以保持API路径一致性
    const sseUrl = this.url.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
      .replace('/ws/', '/sse/')
      .replace('/api/market/', '/api/stock/')
    const fullUrl = `${sseUrl}?symbol=${symbol}&market=${market}`
    
    try {
      this.eventSource = new EventSource(fullUrl)
    } catch (error) {
      console.error('Failed to create SSE connection:', error)
      const errorMessage = new Error('SSE连接创建失败')
      this.callbacks.onError?.(errorMessage)
      return
    }

    this.eventSource.onopen = () => {
      this.status = WebSocketStatus.CONNECTED
      this.fallbackToHttp = false
      this.callbacks.onOpen?.()
    }

    // 监听默认的 message 事件
    this.eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        
        // 处理报价数据更新
        if (data.type === 'quote' && data.data) {
          this.callbacks.onQuoteUpdate?.(data.data as Quote)
          return
        }
        
        // 处理直接的 quote 数据（没有 type 字段，整个消息就是 quote）
        if (data.symbol && data.last !== undefined) {
          this.callbacks.onQuoteUpdate?.(data as Quote)
          return
        }
        
        // 处理订阅确认消息
        if (data.type === 'subscribed' || data.type === 'subscription_confirmed') {
          return
        }
        
      } catch (error) {
        console.error('Error parsing SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    this.eventSource.addEventListener('quote', (event: any) => {
      try {
        const data = JSON.parse(event.data)
        if (data.symbol && data.last !== undefined) {
          this.callbacks.onQuoteUpdate?.(data as Quote)
        }
      } catch (error) {
        console.error('Error parsing SSE quote event:', error)
      }
    })

    this.eventSource.onerror = (error) => {
      this.status = WebSocketStatus.ERROR
      console.error('SSE error for', symbol, market, ':', error)
      
      // 检查是否是开发环境（已移除调试日志）
      const isDevelopment = import.meta.env.DEV
      if (isDevelopment) {
        // SSE连接失败，系统将回退到HTTP轮询模式
      }
      
      // 检查 EventSource 状态
      if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {
        // 连接已关闭，可能是服务器错误或网络问题
        this.fallbackToHttp = true
        const errorMessage = new Error('SSE连接失败，已回退到HTTP轮询模式')
        this.callbacks.onError?.(errorMessage)
        this.disconnect()
      } else if (this.eventSource && this.eventSource.readyState === EventSource.CONNECTING) {
        // 正在连接中，等待连接完成
        const errorMessage = new Error('SSE连接错误')
        this.callbacks.onError?.(errorMessage)
      }
    }

    // EventSource 自动处理重连，不需要手动实现
  }

  // 断开SSE连接
  public disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    this.status = WebSocketStatus.DISCONNECTED
    this.symbol = null
    this.market = null
  }

  // 获取当前连接状态
  public getStatus(): WebSocketStatus {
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

  // SSE不支持客户端发送消息，此方法保留用于兼容性
  public sendMessage(_message: WebSocketMessage): void {
    // SSE不支持客户端发送消息，参数应在连接URL中传递
  }
  
  // 检查是否已回退到HTTP
  public isFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 创建SSE服务实例
// 默认URL从 ws:// 改为 http://，路径从 /ws/ 改为 /sse/
// 同时将 /api/market 替换为 /api/stock 以保持API路径一致性
const baseUrl = import.meta.env.VITE_WEBSOCKET_URL || 'ws://localhost:8000/api/stock/ws/quote'
const sseUrl = baseUrl.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
  .replace('/ws/', '/sse/')
  .replace('/api/market/', '/api/stock/')
export const marketWebSocketService = new MarketWebSocketService(sseUrl)