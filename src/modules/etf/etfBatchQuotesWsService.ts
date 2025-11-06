import { WebSocketStatus, type WebSocketMessage } from '@/modules/market/batchQuotesWsService'
import type { Schemas } from '@/types/generated/api-types'

export interface EtfBatchQuotesWsCallbacks {
  onQuotesUpdate?: (quotes: Record<string, Schemas.Quote>) => void
  onOpen?: () => void
  onClose?: () => void
  onError?: (error: Error) => void
}

export class EtfBatchQuotesWsService {
  private eventSource: EventSource | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: EtfBatchQuotesWsCallbacks = {}
  private symbols: string[] = []
  private fallbackToHttp = false

  constructor(url: string) {
    this.url = url
  }

  public setCallbacks(callbacks: EtfBatchQuotesWsCallbacks): void {
    this.callbacks = callbacks
  }

  public connect(symbols: string[]): void {
    if (this.fallbackToHttp) return
    if (this.eventSource && this.status === WebSocketStatus.CONNECTED && JSON.stringify(this.symbols.sort()) === JSON.stringify(symbols.sort())) return
    if (this.eventSource && JSON.stringify(this.symbols.sort()) !== JSON.stringify(symbols.sort())) this.disconnect()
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
      const errorMessage = new Error('ETF SSE连接创建失败')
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
        if (data.type === 'quotes' && data.data) {
          this.callbacks.onQuotesUpdate?.(data.data as Record<string, Schemas.Quote>)
        } else if (data && typeof data === 'object' && !data.type) {
          // 直接是 quotes 对象
          this.callbacks.onQuotesUpdate?.(data as Record<string, Schemas.Quote>)
        }
      } catch (error) {
        // ignore
      }
    }

    // 监听自定义事件类型
    this.eventSource.addEventListener('quotes', (event: any) => {
      try {
        const data = JSON.parse(event.data)
        if (data && typeof data === 'object') {
          this.callbacks.onQuotesUpdate?.(data as Record<string, Schemas.Quote>)
        }
      } catch (error) {
        // ignore
      }
    })
    
    this.eventSource.onerror = (error) => {
      this.status = WebSocketStatus.ERROR
      const errorMessage = new Error('ETF SSE连接错误')
      this.callbacks.onError?.(errorMessage)
      
      // 检查 EventSource 状态
      if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {
        this.fallbackToHttp = true
        const fallbackError = new Error('ETF SSE连接失败，已回退到HTTP轮询模式')
        this.callbacks.onError?.(fallbackError)
        this.disconnect()
      }
    }

    // EventSource 自动处理重连，不需要手动实现
  }
  
  public disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    this.status = WebSocketStatus.DISCONNECTED
    this.symbols = []
  }
  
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
  
  public isFallbackToHttp() {
    return this.fallbackToHttp
  }
}

// 使用SSE URL
const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
const wsHost = window.location.host
const baseUrl = `${wsProtocol}//${wsHost}/api/etf/ws/quotes`
const sseUrl = baseUrl.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
  .replace('/ws/', '/sse/')
export const etfBatchQuotesWsService = new EtfBatchQuotesWsService(sseUrl)