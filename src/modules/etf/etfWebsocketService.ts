import type { RealTimeQuoteData } from '@/core/types/shared'

// SSE连接状态枚举
export enum EtfWebSocketStatus {
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  ERROR = 'ERROR'
}

// SSE消息类型
export interface EtfWebSocketMessage {
  type: string
  data: any
}

// SSE事件回调接口
export interface EtfWebSocketCallbacks {
  onQuoteUpdate?: (quote: RealTimeQuoteData) => void
  onOpen?: () => void
  onClose?: () => void
  onError?: (error: Error) => void
}

// ETF SSE服务类（使用 EventSource）
export class EtfWebSocketService {
  private eventSource: EventSource | null = null
  private url: string
  private status: EtfWebSocketStatus = EtfWebSocketStatus.DISCONNECTED
  private callbacks: EtfWebSocketCallbacks = {}
  private symbol: string | null = null
  private market: string | null = null
  private fallbackToHttp: boolean = false  // 添加回退标志

  constructor(url: string) {
    this.url = url
  }

  // 设置回调函数
  public setCallbacks(callbacks: EtfWebSocketCallbacks): void {
    this.callbacks = callbacks
  }

  // 连接到SSE服务器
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
    if (this.eventSource && this.status === EtfWebSocketStatus.CONNECTED && 
        this.symbol === symbol && this.market === market) {
      return
    }
    
    // 如果是不同的标的，先断开连接
    if (this.eventSource && (this.symbol !== symbol || this.market !== market)) {
      this.disconnect()
    }

    this.symbol = symbol
    this.market = market
    this.status = EtfWebSocketStatus.CONNECTING
    
    // 将 WebSocket URL 转换为 SSE URL
    const sseUrl = this.url.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
      .replace('/ws/', '/sse/')
    const fullUrl = `${sseUrl}?symbol=${symbol}&market=${market}`
    
    try {
      this.eventSource = new EventSource(fullUrl)
    } catch (error) {
      console.error('Failed to create ETF SSE connection:', error)
      const errorMessage = new Error('ETF SSE连接创建失败')
      this.callbacks.onError?.(errorMessage)
      return
    }

    this.eventSource.onopen = () => {
      this.status = EtfWebSocketStatus.CONNECTED
      this.fallbackToHttp = false
      this.callbacks.onOpen?.()
    }

    // 监听默认的 message 事件
    this.eventSource.onmessage = (event) => {
      try {
        const raw = JSON.parse(event.data)
        // 支持多种消息结构：{type:'quote', data:{...}} 或 直接 {...}
        const payload = raw && typeof raw === 'object'
          ? (raw.type === 'quote' && raw.data ? raw.data : raw)
          : null
        
        if (payload && (payload.symbol || payload.last || payload.lastPrice || payload.last_price)) {
          // 优先使用 last_price（与后端统一），兼容 lastPrice 和 last
          const lastPriceRaw = payload.last_price ?? payload.lastPrice ?? payload.last ?? 0
          // 优先使用 pre_close（与后端统一），兼容 prevClose 和 preClose
          const prevCloseRaw = payload.pre_close ?? payload.prevClose ?? payload.preClose ?? 0
          const turnoverRaw = payload.turnover ?? payload.amount ?? 0
          const updateTime = payload.updateTime ?? payload.timestamp ?? payload.time ?? new Date().toISOString()
          const lastNum = typeof lastPriceRaw === 'string' ? parseFloat(lastPriceRaw) || 0 : lastPriceRaw || 0
          const prevCloseNum = typeof prevCloseRaw === 'string' ? parseFloat(prevCloseRaw) || 0 : prevCloseRaw || 0
          const turnoverNum = typeof turnoverRaw === 'string' ? parseFloat(turnoverRaw) || 0 : turnoverRaw || 0

          // 转换为RealTimeQuoteData格式
          const quote: RealTimeQuoteData = {
            symbol: payload.symbol,
            name: payload.name || '',
            market: payload.market,
            lastPrice: lastNum,
            change: lastNum && prevCloseNum ? lastNum - prevCloseNum : 0,
            changePercent: lastNum && prevCloseNum ? ((lastNum - prevCloseNum) / prevCloseNum) * 100 : 0,
            open: payload.open ?? 0,
            high: payload.high ?? 0,
            low: payload.low ?? 0,
            prevClose: prevCloseNum,
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            turnover: turnoverNum,
            updateTime
          }
          
          this.callbacks.onQuoteUpdate?.(quote)
        } else if (raw && raw.type === 'error') {
          const errorMessage = new Error(raw.message || 'ETF报价错误')
          this.callbacks.onError?.(errorMessage)
        }
      } catch (error) {
        console.error('Error parsing ETF SSE message:', error)
        console.error('Raw message data:', event.data)
      }
    }

    // 监听自定义事件类型
    this.eventSource.addEventListener('quote', (event: any) => {
      try {
        const raw = JSON.parse(event.data)
        const payload = raw && typeof raw === 'object'
          ? (raw.type === 'quote' && raw.data ? raw.data : raw)
          : null
        
        if (payload && (payload.symbol || payload.last || payload.lastPrice || payload.last_price)) {
          // 优先使用 last_price（与后端统一），兼容 lastPrice 和 last
          const lastPriceRaw = payload.last_price ?? payload.lastPrice ?? payload.last ?? 0
          // 优先使用 pre_close（与后端统一），兼容 prevClose 和 preClose
          const prevCloseRaw = payload.pre_close ?? payload.prevClose ?? payload.preClose ?? 0
          const turnoverRaw = payload.turnover ?? payload.amount ?? 0
          const updateTime = payload.updateTime ?? payload.timestamp ?? payload.time ?? new Date().toISOString()
          const lastNum = typeof lastPriceRaw === 'string' ? parseFloat(lastPriceRaw) || 0 : lastPriceRaw || 0
          const prevCloseNum = typeof prevCloseRaw === 'string' ? parseFloat(prevCloseRaw) || 0 : prevCloseRaw || 0
          const turnoverNum = typeof turnoverRaw === 'string' ? parseFloat(turnoverRaw) || 0 : turnoverRaw || 0

          const quote: RealTimeQuoteData = {
            symbol: payload.symbol,
            name: payload.name || '',
            market: payload.market,
            lastPrice: lastNum,
            change: lastNum && prevCloseNum ? lastNum - prevCloseNum : 0,
            changePercent: lastNum && prevCloseNum ? ((lastNum - prevCloseNum) / prevCloseNum) * 100 : 0,
            open: payload.open ?? 0,
            high: payload.high ?? 0,
            low: payload.low ?? 0,
            prevClose: prevCloseNum,
            volume: typeof payload.volume === 'string' ? parseFloat(payload.volume) || 0 : (payload.volume ?? 0),
            turnover: turnoverNum,
            updateTime
          }
          
          this.callbacks.onQuoteUpdate?.(quote)
        }
      } catch (error) {
        console.error('Error parsing ETF SSE quote event:', error)
      }
    })

    this.eventSource.onerror = (error) => {
      this.status = EtfWebSocketStatus.ERROR
      console.error('ETF SSE error for', symbol, market, ':', error)
      
      // 检查是否是开发环境（已移除调试日志）
      const isDevelopment = import.meta.env.DEV
      if (isDevelopment) {
        // ETF SSE连接失败，系统将回退到HTTP轮询模式
      }
      
      // 检查 EventSource 状态
      if (this.eventSource && this.eventSource.readyState === EventSource.CLOSED) {
        this.fallbackToHttp = true
        const fallbackError = new Error('ETF SSE连接失败，已回退到HTTP轮询模式')
        this.callbacks.onError?.(fallbackError)
        this.disconnect()
      } else if (this.eventSource && this.eventSource.readyState === EventSource.CONNECTING) {
        const errorMessage = new Error('ETF SSE连接错误')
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
    this.status = EtfWebSocketStatus.DISCONNECTED
    this.symbol = null
    this.market = null
  }

  // 获取当前连接状态
  public getStatus(): EtfWebSocketStatus {
    if (this.eventSource) {
      switch (this.eventSource.readyState) {
        case EventSource.CONNECTING:
          return EtfWebSocketStatus.CONNECTING
        case EventSource.OPEN:
          return EtfWebSocketStatus.CONNECTED
        case EventSource.CLOSED:
          return EtfWebSocketStatus.DISCONNECTED
        default:
          return EtfWebSocketStatus.DISCONNECTED
      }
    }
    return this.status
  }

  // SSE不支持客户端发送消息，此方法保留用于兼容性
  public sendMessage(): void {
    // SSE不支持客户端发送消息，参数应在连接URL中传递
  }
  
  // 检查是否已回退到HTTP
  public isFallbackToHttp(): boolean {
    return this.fallbackToHttp
  }
}

// 创建ETF SSE服务实例
// 默认URL从 ws:// 改为 http://，路径从 /ws/ 改为 /sse/
const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:'
const host = window.location.host
const baseUrl = import.meta.env.VITE_ETF_WEBSOCKET_URL || `${protocol}//${host}/api/etf/sse/quote`
const sseUrl = baseUrl.replace(/^ws[s]?:\/\//, window.location.protocol === 'https:' ? 'https://' : 'http://')
  .replace('/ws/', '/sse/')
export const etfWebSocketService = new EtfWebSocketService(sseUrl)

