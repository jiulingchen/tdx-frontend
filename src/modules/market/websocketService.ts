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

    // 统一规范symbol格式：后端期望纯代码，如 000002，而不是 SZ000002
    const normalizedSymbol = (() => {
      if (!symbol) return ''
      if ((symbol.startsWith('SZ') || symbol.startsWith('SH')) && symbol.length > 2) return symbol.slice(2)
      return symbol
    })()

    this.symbol = normalizedSymbol
    this.market = market
    this.status = WebSocketStatus.CONNECTING

    // 在开发环境中，动态构建 URL 使用当前页面的 origin（通过 Vite 代理）
    const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
    let sseUrl: string
    
    if (this.url.startsWith('/')) {
      // 相对路径，使用当前页面的 origin（this.url 已经是转换后的 SSE URL）
      sseUrl = `${window.location.origin}${this.url}`
    } else {
      // 将 WebSocket URL 转换为 SSE URL（指向 /api/stock/sse/quotes）
      sseUrl = this.url
        .replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
        .replace('/ws/quote', '/sse/quotes')          // 典型 WS -> SSE
        .replace('/ws/', '/sse/')                     // 兜底 WS -> SSE
    }
    
    // 确保统一使用 /api/stock/ 路径（必须在最后执行，避免被其他替换覆盖）
    if (sseUrl.includes('/api/market/')) {
      sseUrl = sseUrl.replace('/api/market/', '/api/stock/')
    }

    // 新后端接口使用 symbols 参数（逗号分隔，支持批量；这里保持单标的，且只传证券代码）
    const symbolsParam = encodeURIComponent(normalizedSymbol)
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

        // 新批量接口：data.items 为数组，元素为 quote 字典
        if (Array.isArray(data.items)) {
          data.items.forEach((item: Quote) => {
            if (item.symbol && item.last !== undefined) {
              this.callbacks.onQuoteUpdate?.(item as Quote)
            }
          })
          return
        }

        // 兼容单条 quote
        if (data.symbol && data.last !== undefined) {
          this.callbacks.onQuoteUpdate?.(data as Quote)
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
// 从环境变量获取基础URL，优先使用 VITE_STOCK_SERVICE_URL，否则使用 VITE_API_BASE_URL
function getBaseUrl(): string {
  const stockServiceUrl = import.meta.env.VITE_STOCK_SERVICE_URL
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  const websocketUrl = import.meta.env.VITE_WEBSOCKET_URL
  const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
  
  // 开发环境：强制使用相对路径，通过 Vite 代理转发（忽略环境变量）
  if (isDev) {
    // 使用相对路径，在 connect 方法中会动态构建完整 URL（日志已移除）
    return '/api/stock/ws/quote'
  }
  
  if (websocketUrl) {
    return websocketUrl
  }
  
  // 从 API_BASE_URL 提取协议和主机，构建股票服务URL
  if (stockServiceUrl) {
    return `ws://${new URL(stockServiceUrl).host}/api/stock/ws/quote`
  }
  
  // 使用 API_BASE_URL，但需要转换为股票服务端口（如果不同）
  try {
    const apiUrl = new URL(apiBaseUrl)
    // 如果 API_BASE_URL 是 8000，股票服务可能是 8001
    const stockPort = apiUrl.port === '8000' ? '8001' : apiUrl.port || '8001'
    return `ws://${apiUrl.hostname}:${stockPort}/api/stock/ws/quote`
  } catch {
    // 如果解析失败，使用默认值
    return 'ws://localhost:8001/api/stock/ws/quote'
  }
}

const baseUrl = getBaseUrl()
// 如果是相对路径，直接使用；否则转换为 HTTP/HTTPS URL
let sseUrl: string
if (baseUrl.startsWith('/')) {
  // 相对路径，保持原样，在 connect 方法中会动态构建
  sseUrl = baseUrl.replace('/ws/quote', '/sse/quotes').replace('/ws/', '/sse/')
} else {
  // 绝对路径，转换为 HTTP/HTTPS
  sseUrl = baseUrl
    .replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
    .replace('/ws/quote', '/sse/quotes')
    .replace('/ws/', '/sse/')
}

// 确保统一使用 /api/stock/ 路径（必须在最后执行）
if (sseUrl.includes('/api/market/')) {
  sseUrl = sseUrl.replace('/api/market/', '/api/stock/')
}

// 开发环境初始化日志已移除，避免控制台噪音

export const marketWebSocketService = new MarketWebSocketService(sseUrl)
