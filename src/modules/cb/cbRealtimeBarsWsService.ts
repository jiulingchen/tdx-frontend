// 可转债实时K线WebSocket服务
import type { Schemas } from '../../types/generated/api-types'

type Bar = Schemas.Bar

export enum WebSocketStatus {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR',
  RECONNECTING = 'RECONNECTING'
}

export interface WebSocketMessage {
  type: 'bars' | 'error' | 'ping' | 'pong'
  data?: any
}

export interface CbRealtimeBarsWsCallbacks {
  onBarsUpdate?: (bars: Bar[], name?: string) => void
  onError?: (error: Error) => void
  onOpen?: () => void
  onClose?: () => void
}

// 可转债实时K线SSE服务类（使用 EventSource）
export class CbRealtimeBarsWsService {
  private eventSource: EventSource | null = null
  private url = ''
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private symbol: string = ''
  private market: string = ''
  private period: string = '1m'
  private limit: number = 200
  private fallbackToHttp = false
  private callbacks: CbRealtimeBarsWsCallbacks = {}
  
  constructor(baseUrl?: string) {
    // 使用传入的baseUrl或默认值，将 WebSocket URL 转换为 SSE URL
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = baseUrl || `${wsProtocol}//${window.location.host}/api/cb/ws/realtime-bars`
    this.url = wsUrl.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
      .replace('/ws/', '/sse/')
  }

  public setCallbacks(callbacks: CbRealtimeBarsWsCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到SSE服务器
  public connect(symbol: string, market: string, period: string = '1m', limit: number = 200): void {
    
    // 参数验证：如果 symbol 或 market 为空，则不连接
    if (!symbol || !market || symbol === 'null' || market === 'null' || !symbol.trim() || !market.trim()) {
      console.warn('可转债SSE连接失败：symbol 或 market 参数无效', { symbol, market })
      return
    }
    
    // 如果之前设置过fallbackToHttp，尝试重置它（重新尝试SSE）
    if (this.fallbackToHttp) {
      this.fallbackToHttp = false
    }

    // 如果已经连接并且是同一个标的和周期，直接返回
    if (this.eventSource && this.status === WebSocketStatus.CONNECTED && 
        this.symbol === symbol && this.market === market && this.period === period && this.limit === limit) {
      return
    }
    
    // 如果是不同的标的或周期，先断开连接
    if (this.eventSource && (this.symbol !== symbol || this.market !== market || this.period !== period || this.limit !== limit)) {
      this.disconnect()
    }

    this.symbol = symbol
    this.market = market
    this.period = period
    this.limit = limit
    this.status = WebSocketStatus.CONNECTING
    const fullUrl = `${this.url}?symbol=${symbol}&market=${market}&category=${period}&limit=${limit}`
    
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
        
        // 后端返回的消息格式：{symbol, market, category, count, bars, name, ...}
        // 可能没有type字段，需要直接检查是否有bars字段
        let barsToUpdate: Bar[] | null = null
        // 提取name字段：如果字段存在（即使是null），也传递；如果字段不存在，传递undefined
        const name = 'name' in data ? data.name : undefined
        
        if (data.bars && Array.isArray(data.bars)) {
          // 后端返回格式：{bars: [...], name: "xxx"}
          barsToUpdate = data.bars
        } else if (data.type === 'bars' && data.data && Array.isArray(data.data)) {
          // 标准格式：{type: 'bars', data: [...]}
          barsToUpdate = data.data
        } else if (Array.isArray(data)) {
          // 直接是数组格式
          barsToUpdate = data
        } else if (data.type === 'error') {
          const errorMessage = new Error(data.data?.message || 'SSE错误')
          this.callbacks.onError?.(errorMessage)
          return
        }
        
        if (barsToUpdate) {
          this.callbacks.onBarsUpdate?.(barsToUpdate as Bar[], name)
        }
      } catch (error) {
        console.error('Error parsing SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    this.eventSource.addEventListener('bars', (event: any) => {
      try {
        const data = JSON.parse(event.data)
        let barsToUpdate: Bar[] | null = null
        const name = 'name' in data ? data.name : undefined
        
        if (data.bars && Array.isArray(data.bars)) {
          barsToUpdate = data.bars
        } else if (Array.isArray(data)) {
          barsToUpdate = data
        }
        
        if (barsToUpdate) {
          this.callbacks.onBarsUpdate?.(barsToUpdate as Bar[], name)
        }
      } catch (error) {
        console.error('Error parsing SSE bars event:', error)
      }
    })

    this.eventSource.onerror = (error) => {
      this.status = WebSocketStatus.ERROR
      console.error('SSE error:', error)
      
      // 检查 EventSource 状态
      if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {
        this.fallbackToHttp = true
        console.warn('SSE connection failed, falling back to HTTP')
        const errorMessage = new Error('SSE连接失败，已回退到HTTP模式')
        this.callbacks.onError?.(errorMessage)
        this.disconnect()
      } else if (this.eventSource && this.eventSource.readyState === EventSource.CONNECTING) {
        const errorMessage = new Error('SSE连接错误')
        this.callbacks.onError?.(errorMessage)
      }
    }

    // EventSource 自动处理重连，不需要手动实现
  }

  // 断开连接
  public disconnect(clearSymbol: boolean = false): void {
    // 如果是要清空symbol（组件卸载），设置fallbackToHttp标志，防止重连
    if (clearSymbol) {
      this.fallbackToHttp = true
    }
    
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    
    this.status = WebSocketStatus.DISCONNECTED
    
    // 只有在明确需要清空时才清空 symbol 和 market（例如组件卸载时）
    if (clearSymbol) {
      this.symbol = ''
      this.market = ''
      this.period = '1m'
    }
  }

  // 获取连接状态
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

  // 获取是否已回退到HTTP
  public isFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 创建单例实例
export const cbRealtimeBarsWsService = new CbRealtimeBarsWsService()
