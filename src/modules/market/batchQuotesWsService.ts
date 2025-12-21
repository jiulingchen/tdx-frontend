/**
 * 股票市场批量报价SSE服务（保留作为备选方案）
 * 
 * 注意：此SSE服务应保留作为备选方案，即使已实现WebSocket服务。
 * 某些客户端可能不支持WebSocket，SSE可以作为降级方案。
 * 
 * WebSocket服务：batchQuotesWebSocketService.ts
 * SSE服务：batchQuotesWsService.ts（当前文件）
 */
import type { Schemas } from '@/types/generated/api-types'
import { WebSocketStatus, type WebSocketMessage, type BatchQuotesCallbacks } from '@/core/types/shared'

// 使用API生成的Quote类型
type Quote = Schemas.Quote

// 重新导出共享类型
export { WebSocketStatus, type WebSocketMessage }

// SSE事件回调接口
export interface BatchQuotesWsCallbacks extends BatchQuotesCallbacks<Quote> {}

// 批量行情SSE服务类（使用 EventSource）
export class BatchQuotesWsService {
  private eventSource: EventSource | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: BatchQuotesWsCallbacks = {}
  private symbols: string[] = []
  private fallbackToHttp: boolean = false

  constructor(url: string) {
    this.url = url
  }

  // 设置回调函数
  public setCallbacks(callbacks: BatchQuotesWsCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到SSE服务器
  public connect(symbols: string[]): void {
    // 统一规范symbols格式：后端期望纯代码，如 000001，而不是 SZ000001
    const normalizedSymbols = symbols
      .map(symbol => {
        if (!symbol) return ''
        if ((symbol.startsWith('SZ') || symbol.startsWith('SH')) && symbol.length > 2) return symbol.slice(2)
        return symbol
      })
      .filter(Boolean) as string[]
    // 如果已回退到HTTP，则直接返回
    if (this.fallbackToHttp) {
      return
    }

    // 如果已经连接并且是相同的标的列表，直接返回
    if (this.eventSource && this.status === WebSocketStatus.CONNECTED && 
        JSON.stringify(this.symbols.sort()) === JSON.stringify(normalizedSymbols.sort())) {
      return
    }
    
    // 如果是不同的标的列表，先断开连接
    if (this.eventSource && JSON.stringify(this.symbols.sort()) !== JSON.stringify(normalizedSymbols.sort())) {
      this.disconnect()
    }

    this.symbols = [...normalizedSymbols]
    this.status = WebSocketStatus.CONNECTING
    const symbolsParam = normalizedSymbols.join(',')
    
    // 在开发环境中，动态构建 URL 使用当前页面的 origin（通过 Vite 代理）
    let sseUrl: string
    
    if (this.url.startsWith('/')) {
      // 相对路径，使用当前页面的 origin（this.url 已经是 /api/stock/sse/quotes）
      sseUrl = `${window.location.origin}${this.url}`
    } else {
      // 将 WebSocket URL 转换为 SSE URL
      sseUrl = this.url.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
        .replace('/ws/', '/sse/')
    }
    
    // 确保统一使用 /api/stock/ 路径
    if (sseUrl.includes('/api/market/')) {
      sseUrl = sseUrl.replace('/api/market/', '/api/stock/')
    }
    
    const fullUrl = `${sseUrl}?symbols=${symbolsParam}`
    
    // 开发环境调试日志已移除，避免污染控制台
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
        
        // 处理错误消息
        if (data.error) {
          console.error('[BatchSSE] 服务器错误:', data.error)
          return
        }
        
        // 新后端接口格式：{"count": number, "items": Quote[]}
        if (Array.isArray(data.items)) {
          // 将数组转换为以 symbol 为 key 的对象
          const quotesMap: Record<string, Quote> = {}
          data.items.forEach((item: Quote) => {
            const hasCode = typeof (item as any)?.code === 'string' && (item as any).code.length > 0
            if (item && typeof item === 'object' && (item.symbol || hasCode)) {
              const symbol = item.symbol || ((item as any).code as string) || ''
              // 生成 key：优先使用 market+symbol，如果 symbol 已经包含市场前缀则直接使用
              let key = symbol
              if (item.market && !symbol.startsWith(item.market)) {
                key = `${item.market}${symbol}`
              }
              quotesMap[key] = item as Quote
            }
          })
          if (Object.keys(quotesMap).length > 0) {
            this.callbacks.onQuotesUpdate?.(quotesMap)
          } else if (import.meta.env.DEV) {
            console.warn('[BatchSSE] items 数组为空或格式不正确:', data.items)
          }
          return
        }
        
        // 兼容旧格式：data.type === 'quotes' && data.data
        if (data.type === 'quotes' && data.data) {
          this.callbacks.onQuotesUpdate?.(data.data as Record<string, Quote>)
          return
        }
        
        // 兼容直接是 quotes 对象（Record<string, Quote>）
        if (data && typeof data === 'object' && !data.type && !data.items) {
          this.callbacks.onQuotesUpdate?.(data as Record<string, Quote>)
          return
        }
        
        // 开发环境调试：记录未处理的数据格式
        if (import.meta.env.DEV) {
          console.warn('[BatchSSE] 未识别的数据格式:', data)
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
        if (data && typeof data === 'object') {
          this.callbacks.onQuotesUpdate?.(data as Record<string, Quote>)
        }
      } catch (error) {
        console.error('Error parsing SSE quotes event:', error)
      }
    })

    this.eventSource.onerror = (error) => {
      this.status = WebSocketStatus.ERROR
      console.error('SSE error for symbols', symbols, ':', error)
      
      // 检查是否是开发环境（已移除调试日志）
      // SSE连接失败时，系统将回退到HTTP轮询模式
      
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
  public sendMessage(_message: WebSocketMessage): void {
    // SSE不支持客户端发送消息，参数应在连接URL中传递
  }
  
  // 检查是否已回退到HTTP
  public isFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 创建批量行情SSE服务实例
// 从环境变量获取基础URL，优先使用 VITE_STOCK_SERVICE_URL，否则使用 VITE_API_BASE_URL
function getBaseUrl(): string {
  const stockServiceUrl = import.meta.env.VITE_STOCK_SERVICE_URL
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  const websocketUrl = import.meta.env.VITE_WEBSOCKET_URL_BATCH
  const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
  
  // 开发环境调试：输出环境变量值（日志已移除，避免污染控制台）
  
  // 开发环境：强制使用相对路径，通过 Vite 代理转发（忽略环境变量）
  if (isDev) {
    // 使用相对路径，在 connect 方法中会动态构建完整 URL（日志已移除）
    return '/api/stock/ws/quotes'
  }
  
  if (websocketUrl) {
    return websocketUrl
  }
  
  // 从 API_BASE_URL 提取协议和主机，构建股票服务URL
  if (stockServiceUrl) {
    const url = `ws://${new URL(stockServiceUrl).host}/api/stock/ws/quotes`
    return url
  }
  
  // 使用 API_BASE_URL，但需要转换为股票服务端口（如果不同）
  try {
    const apiUrl = new URL(apiBaseUrl)
    // 如果 API_BASE_URL 是 8000，股票服务可能是 8001
    const stockPort = apiUrl.port === '8000' ? '8001' : apiUrl.port || '8001'
    const url = `ws://${apiUrl.hostname}:${stockPort}/api/stock/ws/quotes`
    return url
  } catch {
    // 如果解析失败，使用默认值
    const url = 'ws://localhost:8001/api/stock/ws/quotes'
    return url
  }
}

const baseUrl = getBaseUrl()
// 如果是相对路径，直接使用；否则转换为 HTTP/HTTPS URL
let sseUrl: string
if (baseUrl.startsWith('/')) {
  // 相对路径，保持原样，在 connect 方法中会动态构建
  sseUrl = baseUrl.replace('/ws/', '/sse/')
} else {
  // 绝对路径，转换为 HTTP/HTTPS
  sseUrl = baseUrl.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
    .replace('/ws/', '/sse/')
}

// 确保统一使用 /api/stock/ 路径
if (sseUrl.includes('/api/market/')) {
  sseUrl = sseUrl.replace('/api/market/', '/api/stock/')
}

// 开发环境初始化日志已移除，避免控制台噪音

export const batchQuotesWsService = new BatchQuotesWsService(sseUrl)