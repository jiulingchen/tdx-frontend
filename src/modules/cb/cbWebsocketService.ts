import type { ConvertibleBondQuote } from './types/cbTypes'
import { adaptCbQuote } from './adapters/cbQuoteAdapter'

// SSE连接状态枚举
export enum WebSocketStatus {
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  ERROR = 'ERROR'
}

// SSE消息类型
export interface WebSocketMessage {
  type: string
  data: any
}

// SSE事件回调接口
export interface CbWebSocketCallbacks {
  onQuoteUpdate?: (quote: ConvertibleBondQuote) => void
  onOpen?: () => void
  onClose?: () => void
  onError?: (error: Error) => void
}

// 可转债SSE服务类（使用 EventSource）
export class CbWebSocketService {
  private eventSource: EventSource | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: CbWebSocketCallbacks = {}
  private symbol: string | null = null
  private market: string | null = null
  private fallbackToHttp: boolean = false  // 添加回退标志

  constructor(url: string) {
    this.url = url
  }

  // 设置回调函数
  public setCallbacks(callbacks: CbWebSocketCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到SSE服务器（基于 /api/cb/sse/quotes，单标的场景实际只订阅一个）
  public connect(symbol: string, market: string): void {
    // 参数验证：如果 symbol 或 market 为 null、undefined 或空字符串，则不连接
    if (!symbol || !market || symbol === 'null' || market === 'null') {
      // 参数无效，跳过连接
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
    
    // 统一使用相对路径 /api/cb/sse/quotes，通过代理转发到后端
    // 后端根据代码前缀自动推断市场，这里只传 symbols 即可
    const sseUrl = this.url
    const fullUrl = `${sseUrl}?symbols=${symbol}`
    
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

        // 尝试解析为JSON
        let data: any;
        try {
          data = JSON.parse(event.data);
        } catch {
          // 如果不是JSON格式，直接使用原始数据
          data = event.data;
        }
        

        // 处理不同格式的数据
        if (data && typeof data === 'object') {
          // 批量格式：{ count, items: [...] }
          if (Array.isArray((data as any).items) && (data as any).items.length > 0) {
            const first = (data as any).items[0]
            const adapted = adaptCbQuote(first)
            this.callbacks.onQuoteUpdate?.(adapted)
          } 
          // 如果直接是报价数据对象
          else if ((data as any).symbol || (data as any).code) {
            const adapted = adaptCbQuote(data)
            this.callbacks.onQuoteUpdate?.(adapted)
          }
          // 如果是包装对象但没有type字段
          else if (!(data as any).type) {
            const adapted = adaptCbQuote(data)
            this.callbacks.onQuoteUpdate?.(adapted)
          }
        }
      } catch (error) {
        console.error('Error parsing SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    this.eventSource.addEventListener('quote', (event: any) => {
      try {

        // 尝试解析为JSON
        let data: any;
        try {
          data = JSON.parse(event.data);
        } catch {
          // 如果不是JSON格式，直接使用原始数据
          data = event.data;
        }
        

        // 处理不同格式的数据
        if (data && typeof data === 'object') {
          // 批量格式：{ count, items: [...] }
          if (Array.isArray((data as any).items) && (data as any).items.length > 0) {
            const first = (data as any).items[0]
            const adapted = adaptCbQuote(first)
            this.callbacks.onQuoteUpdate?.(adapted)
          }
          // 包装对象 data.data
          else if ((data as any).data && typeof (data as any).data === 'object') {
            const adapted = adaptCbQuote((data as any).data)
            this.callbacks.onQuoteUpdate?.(adapted)
          } 
          // 否则直接使用 data
          else {
            const adapted = adaptCbQuote(data)
            this.callbacks.onQuoteUpdate?.(adapted)
          }
        }
      } catch (error) {
        console.error('Error parsing SSE quote event:', error)
        console.error('Raw quote event data:', event.data)
      }
    })

    this.eventSource.onerror = (error) => {
      console.error('SSE error for', symbol, market, ':', error)
      this.status = WebSocketStatus.ERROR
      
      // 检查是否是开发环境（已移除调试日志）
      const isDevelopment = import.meta.env.DEV
      if (isDevelopment) {
        // SSE连接失败，系统将回退到HTTP轮询模式
      }
      
      // 检查 EventSource 状态
      if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {

        this.fallbackToHttp = true
        const fallbackError = new Error('SSE连接失败，已回退到HTTP轮询模式')
        this.callbacks.onError?.(fallbackError)
        this.disconnect()
      } else if (this.eventSource && this.eventSource.readyState === EventSource.CONNECTING) {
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

// 创建可转债SSE服务实例（保留用于向后兼容）
// 统一使用相对路径 /api/cb/sse/quotes，通过前端或网关代理到后端 tdx-cb-service
const sseUrl = '/api/cb/sse/quotes'
export const cbWebSocketService = new CbWebSocketService(sseUrl)

// 导出高性能WebSocket二进制协议服务（推荐使用）
export { cbWebSocketBinaryService } from './services/cbWebSocketBinaryService'
export type { CbWebSocketCallbacks } from './services/cbWebSocketBinaryService'
export { WebSocketStatus as BinaryWebSocketStatus } from './services/cbWebSocketBinaryService'