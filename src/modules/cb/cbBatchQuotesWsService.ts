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

// 可转债批量行情SSE服务类（使用 EventSource）
export class CbBatchQuotesWsService {
  private eventSource: EventSource | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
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

  // 连接到SSE服务器
  public connect(symbols: string[]): void {
    // 如果已回退到HTTP，则直接返回
    if (this.fallbackToHttp) {
      return
    }

    // 如果已经连接并且是相同的标的列表，直接返回
    if (this.eventSource && this.status === WebSocketStatus.CONNECTED && 
        JSON.stringify(this.symbols.sort()) === JSON.stringify(symbols.sort())) {
      return
    }
    
    // 如果是不同的标的列表，先断开连接
    if (this.eventSource && JSON.stringify(this.symbols.sort()) !== JSON.stringify(symbols.sort())) {
      this.disconnect()
    }

    this.symbols = [...symbols]
    this.status = WebSocketStatus.CONNECTING
    const symbolsParam = symbols.join(',')
    
    // 将 WebSocket URL 转换为 SSE URL
    const sseUrl = this.url.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
      .replace('/ws/', '/sse/')
    const fullUrl = `${sseUrl}?symbols=${symbolsParam}`
    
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

        // 1) 标准格式：{ type: 'quotes', data: { [symbol]: quote } }
        if (data.type === 'quotes' && data.data) {
          const adaptedQuotes: Record<string, ConvertibleBondQuote> = {}
          Object.keys(data.data).forEach(symbol => {
            adaptedQuotes[symbol] = adaptCbQuote(data.data[symbol])
          })
          this.callbacks.onQuotesUpdate?.(adaptedQuotes as Record<string, ConvertibleBondQuote>)
          return
        }

        // 2) 当前后端返回格式：{ count: 1, items: [ { ... quote ... } ] }
        if (Array.isArray(data.items)) {
          const adaptedQuotes: Record<string, ConvertibleBondQuote> = {}
          data.items.forEach((item: any) => {
            if (!item) return
            const symbol = item.symbol || item.code || ''
            if (!symbol) return
            adaptedQuotes[symbol] = adaptCbQuote(item)
          })
          if (Object.keys(adaptedQuotes).length > 0) {
            this.callbacks.onQuotesUpdate?.(adaptedQuotes)
          }
          return
        }

        // 3) 退化格式：直接是 { [symbol]: quote } 对象
        if (data && typeof data === 'object' && !data.type) {
          const adaptedQuotes: Record<string, ConvertibleBondQuote> = {}
          Object.keys(data).forEach(symbol => {
            adaptedQuotes[symbol] = adaptCbQuote(data[symbol])
          })
          this.callbacks.onQuotesUpdate?.(adaptedQuotes)
        }
      } catch (error) {
        console.error('Error parsing SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    this.eventSource.addEventListener('quotes', (event: any) => {
      try {
        const data = JSON.parse(event.data)

        if (Array.isArray(data?.items)) {
          const adaptedQuotes: Record<string, ConvertibleBondQuote> = {}
          data.items.forEach((item: any) => {
            if (!item) return
            const symbol = item.symbol || item.code || ''
            if (!symbol) return
            adaptedQuotes[symbol] = adaptCbQuote(item)
          })
          if (Object.keys(adaptedQuotes).length > 0) {
            this.callbacks.onQuotesUpdate?.(adaptedQuotes)
          }
          return
        }

        if (data && typeof data === 'object') {
          const adaptedQuotes: Record<string, ConvertibleBondQuote> = {}
          Object.keys(data).forEach(symbol => {
            adaptedQuotes[symbol] = adaptCbQuote(data[symbol])
          })
          this.callbacks.onQuotesUpdate?.(adaptedQuotes)
        }
      } catch (error) {
        console.error('Error parsing SSE quotes event:', error)
      }
    })

    this.eventSource.onerror = (error) => {
      this.status = WebSocketStatus.ERROR
      console.error('SSE error for symbols', symbols, ':', error)
      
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
    this.symbols = []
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
  public sendMessage(message: WebSocketMessage): void {
    // SSE不支持客户端发送消息，参数应在连接URL中传递
  }
  
  // 检查是否已回退到HTTP
  public isFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 创建可转债批量行情SSE服务实例（保留用于向后兼容）
// 统一使用相对路径，通过前端或网关的 /api/cb 代理到后端 tdx-cb-service
// 开发环境：由 Vite 代理到 http://127.0.0.1:8002
// 生产环境：由网关/Nginx 代理到可转债服务
const sseUrl = '/api/cb/sse/quotes'
export const cbBatchQuotesWsService = new CbBatchQuotesWsService(sseUrl)

// 导出高性能WebSocket二进制协议服务（推荐使用，支持批量报价）
export { cbWebSocketBinaryService } from './services/cbWebSocketBinaryService'
export type { CbWebSocketCallbacks } from './services/cbWebSocketBinaryService'
export { WebSocketStatus as BinaryWebSocketStatus } from './services/cbWebSocketBinaryService'