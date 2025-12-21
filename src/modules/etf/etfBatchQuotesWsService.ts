/**
 * ETF批量报价SSE服务（保留作为备选方案）
 * 
 * 注意：此SSE服务应保留作为备选方案，即使已实现WebSocket服务。
 * 某些客户端可能不支持WebSocket，SSE可以作为降级方案。
 * 
 * WebSocket服务：etfBatchQuotesWebSocketService.ts
 * SSE服务：etfBatchQuotesWsService.ts（当前文件）
 */
import { WebSocketStatus, type BatchQuotesCallbacks } from '@/core/types/shared'
import type { Schemas } from '@/types/generated/api-types'

type Quote = Schemas.Quote

export interface EtfBatchQuotesWsCallbacks extends BatchQuotesCallbacks<Quote> {}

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
    } catch (_error) {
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
      } catch (_error) {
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
      } catch (_error) {
        // ignore
      }
    })
    
    this.eventSource.onerror = (_error) => {
      this.status = WebSocketStatus.ERROR
      
      // 检查 EventSource 状态
      if (this.eventSource) {
        // 如果连接已关闭（包括422等HTTP错误状态）
        if (this.eventSource.readyState === EventSource.CLOSED) {
          this.fallbackToHttp = true
          const fallbackError = new Error('ETF SSE连接失败，已回退到HTTP轮询模式')
          this.callbacks.onError?.(fallbackError)
          this.disconnect()
          return
        }
        
        // 如果正在连接但出现错误（可能是422等错误）
        if (this.eventSource.readyState === EventSource.CONNECTING) {
          // 延迟检查，如果持续失败则切换到HTTP
          setTimeout(() => {
            if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {
              this.fallbackToHttp = true
              const fallbackError = new Error('ETF SSE连接失败，已回退到HTTP轮询模式')
              this.callbacks.onError?.(fallbackError)
              this.disconnect()
            }
          }, 1000)
        }
      }
      
      // 发送一般错误消息
      const errorMessage = new Error('ETF SSE连接错误')
      this.callbacks.onError?.(errorMessage)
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