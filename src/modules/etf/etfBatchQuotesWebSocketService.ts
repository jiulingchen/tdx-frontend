/**
 * ETF批量报价WebSocket服务（二进制协议）
 * 
 * 特性：
 * - 使用WebSocket双向通信
 * - 二进制协议，减少传输开销
 * - 增量更新，只传输变化的数据
 * - 数据压缩（zstd/gzip），进一步减少传输量
 */
import { WebSocketStatus, type BatchQuotesCallbacks } from '@/core/types/shared'
import type { Schemas } from '@/types/generated/api-types'
import { decodeProtocol, encodeProtocol, MessageType } from '@/core/protocols/websocketBinaryProtocol'

type Quote = Schemas.Quote

export interface EtfBatchQuotesWsCallbacks extends BatchQuotesCallbacks<Quote> {}

export class EtfBatchQuotesWebSocketService {
  private websocket: WebSocket | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: EtfBatchQuotesWsCallbacks = {}
  private symbols: string[] = []
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private reconnectTimer: number | null = null
  private heartbeatTimer: number | null = null
  private heartbeatInterval = 30000 // 30秒心跳
  
  // 增量更新缓存：存储每个连接的完整数据快照
  private dataCache: Record<string, Quote> = {}
  private cacheKey: string = ''

  constructor(url: string) {
    this.url = url
  }

  public setCallbacks(callbacks: EtfBatchQuotesWsCallbacks): void {
    this.callbacks = callbacks
  }

  public connect(symbols: string[]): void {
    // 如果已经连接并且是相同的标的列表，直接返回
    if (this.websocket && 
        this.status === WebSocketStatus.CONNECTED && 
        JSON.stringify(this.symbols.sort()) === JSON.stringify(symbols.sort())) {
      return
    }
    
    // 如果是不同的标的列表，先断开连接
    if (this.websocket && JSON.stringify(this.symbols.sort()) !== JSON.stringify(symbols.sort())) {
      this.disconnect()
    }

    this.symbols = [...symbols]
    this.status = WebSocketStatus.CONNECTING
    this.cacheKey = `etf:quotes:${symbols.sort().join(',')}`
    
    // 构建WebSocket URL
    const symbolsParam = symbols.join(',')
    let wsUrl: string
    
    if (this.url.startsWith('/')) {
      // 相对路径，从API基础URL获取正确的host（开发和生产环境都直接连接后端）
      const etfApiUrl = import.meta.env.VITE_ETF_API_URL
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
      try {
        let apiUrl: URL
        if (etfApiUrl) {
          apiUrl = new URL(etfApiUrl)
        } else if (apiBaseUrl) {
          apiUrl = new URL(apiBaseUrl)
          // 如果API_BASE_URL是8000，ETF服务在8003端口
          if (apiUrl.port === '8000') {
            apiUrl.port = '8003'
          } else if (!apiUrl.port) {
            apiUrl.port = '8003'
          }
        } else {
          // 使用默认值
          const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
          const defaultHost = isDev ? 'localhost:8003' : window.location.host
          const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
          wsUrl = `${wsProtocol}//${defaultHost}${this.url}?symbols=${symbolsParam}`
          return
        }
        const wsProtocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:'
        wsUrl = `${wsProtocol}//${apiUrl.host}${this.url}?symbols=${symbolsParam}`
      } catch {
        // 如果解析失败，回退到使用默认端口
        const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
        const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        const defaultHost = isDev ? 'localhost:8003' : window.location.host
        wsUrl = `${wsProtocol}//${defaultHost}${this.url}?symbols=${symbolsParam}`
      }
    } else if (this.url.startsWith('ws://') || this.url.startsWith('wss://')) {
      // 已经是WebSocket URL，但需要检查端口是否正确
      try {
        const urlObj = new URL(this.url)
        // 如果端口是8000，转换为8003（ETF服务端口）
        if (urlObj.port === '8000' && urlObj.pathname.includes('/api/etf/')) {
          urlObj.port = '8003'
        }
        wsUrl = `${urlObj.toString()}?symbols=${symbolsParam}`
      } catch {
        // 如果解析失败，直接使用原URL
        wsUrl = `${this.url}?symbols=${symbolsParam}`
      }
    } else {
      // HTTP/HTTPS URL，转换为WebSocket
      const wsProtocol = this.url.startsWith('https://') ? 'wss:' : 'ws:'
      wsUrl = this.url.replace(/^https?:\/\//, wsProtocol === 'wss:' ? 'wss://' : 'ws://')
        .replace('/sse/', '/ws/')
        .replace('/api/etf/sse/', '/api/etf/ws/')
      if (!wsUrl.includes('?')) {
        wsUrl = `${wsUrl}?symbols=${symbolsParam}`
      } else {
        wsUrl = `${wsUrl}&symbols=${symbolsParam}`
      }
    }
    
    try {
      this.websocket = new WebSocket(wsUrl)
      this.websocket.binaryType = 'arraybuffer' // 接收二进制数据
      
      this.websocket.onopen = () => {
        this.status = WebSocketStatus.CONNECTED
        this.reconnectAttempts = 0
        this.callbacks.onOpen?.()
        this.startHeartbeat()
      }
      
      this.websocket.onmessage = async (event) => {
        try {
          // 接收二进制数据
          const buffer = event.data instanceof ArrayBuffer 
            ? event.data 
            : new Uint8Array(event.data).buffer
          
          // 解码协议
          const { messageType, data, isCompressed, isIncremental } = await decodeProtocol(buffer)
          
          if (messageType === MessageType.QUOTE) {
            // 处理报价消息（包括空数据情况）
            if (data) {
              // 如果是全量更新且items为空数组，说明没有数据，需要通知前端
              if (!isIncremental && data.items && Array.isArray(data.items) && data.items.length === 0) {
                console.warn('[ETF-WS] 收到空数据响应，标的可能不存在或数据源暂时无法获取:', data)
                // 清空缓存并通知回调，让前端显示"暂无数据"
                this.dataCache = {}
                this.callbacks.onQuotesUpdate?.({})
              } else if (data.items && Array.isArray(data.items) && data.items.length > 0) {
                // 有数据，正常处理
                this.handleQuoteMessage(data, isIncremental)
              } else if (Object.keys(data).length > 0) {
                // 其他格式的数据，尝试处理
                this.handleQuoteMessage(data, isIncremental)
              }
            }
          } else if (messageType === MessageType.HEARTBEAT) {
            // 心跳响应，无需处理
            this.resetHeartbeat()
          } else if (messageType === MessageType.ERROR) {
            const error = new Error(data?.error || 'WebSocket错误')
            this.callbacks.onError?.(error)
          }
        } catch (error) {
          console.error('[ETF-WS] 消息解码失败:', error)
          this.callbacks.onError?.(error as Error)
        }
      }
      
      this.websocket.onerror = (error) => {
        console.error('[ETF-WS] WebSocket错误:', error)
        this.status = WebSocketStatus.ERROR
        this.callbacks.onError?.(new Error('WebSocket连接错误'))
      }
      
      this.websocket.onclose = (event) => {
        this.status = WebSocketStatus.DISCONNECTED
        this.stopHeartbeat()
        this.callbacks.onClose?.()
        
        // 如果不是正常关闭，尝试重连
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect()
        }
      }
    } catch (error) {
      console.error('[ETF-WS] WebSocket连接创建失败:', error)
      this.status = WebSocketStatus.ERROR
      this.callbacks.onError?.(new Error('WebSocket连接创建失败'))
    }
  }

  /**
   * 适配报价数据格式（将后端字段映射到前端字段）
   */
  private adaptQuoteData(item: any): Quote {
    // 字段映射：使用 ?? 而不是 ||，避免0值被误判
    const lastPriceRaw = item.last_price ?? item.lastPrice ?? item.last
    const prevCloseRaw = item.pre_close ?? item.preClose ?? item.prevClose ?? item.preClosePrice
    const openRaw = item.open ?? item.open_price
    const highRaw = item.high ?? item.high_price
    const lowRaw = item.low ?? item.low_price
    const amountRaw = item.amount ?? item.turnover
    
    // 数值转换：确保正确处理数字类型（包括0值）
    const lastNum = typeof lastPriceRaw === 'string' 
      ? (isNaN(parseFloat(lastPriceRaw)) ? undefined : parseFloat(lastPriceRaw))
      : (typeof lastPriceRaw === 'number' ? lastPriceRaw : undefined)
    const prevCloseNum = typeof prevCloseRaw === 'string'
      ? (isNaN(parseFloat(prevCloseRaw)) ? undefined : parseFloat(prevCloseRaw))
      : (typeof prevCloseRaw === 'number' ? prevCloseRaw : undefined)
    const openNum = typeof openRaw === 'string'
      ? (isNaN(parseFloat(openRaw)) ? undefined : parseFloat(openRaw))
      : (typeof openRaw === 'number' ? openRaw : undefined)
    const highNum = typeof highRaw === 'string'
      ? (isNaN(parseFloat(highRaw)) ? undefined : parseFloat(highRaw))
      : (typeof highRaw === 'number' ? highRaw : undefined)
    const lowNum = typeof lowRaw === 'string'
      ? (isNaN(parseFloat(lowRaw)) ? undefined : parseFloat(lowRaw))
      : (typeof lowRaw === 'number' ? lowRaw : undefined)
    const volumeNum = typeof item.volume === 'string'
      ? (isNaN(parseFloat(item.volume)) ? 0 : parseFloat(item.volume))
      : (typeof item.volume === 'number' ? item.volume : 0)
    const amountNum = typeof amountRaw === 'string'
      ? (isNaN(parseFloat(amountRaw)) ? 0 : parseFloat(amountRaw))
      : (typeof amountRaw === 'number' ? amountRaw : 0)
    
    return {
      ...item,
      // 字段映射：后端返回 last_price，前端使用 last
      // 使用转换后的数值，如果为undefined则使用0（但会在显示时检查）
      last: lastNum !== undefined ? lastNum : 0,
      pre_close: prevCloseNum !== undefined ? prevCloseNum : 0,
      open: openNum !== undefined ? openNum : 0,
      high: highNum !== undefined ? highNum : 0,
      low: lowNum !== undefined ? lowNum : 0,
      volume: volumeNum,
      amount: amountNum,
      timestamp: item.timestamp || new Date().toISOString(),
      // 保留原始字段（如果存在）
      symbol: item.symbol || '',
      name: item.name || '',
      market: item.market || 'SZ'
    } as Quote
  }

  /**
   * 处理报价消息（支持增量更新）
   */
  private handleQuoteMessage(data: any, isIncremental: boolean): void {
    try {
      if (!data || typeof data !== 'object') {
        return
      }

      // 处理增量更新
      if (isIncremental && data.items && Array.isArray(data.items)) {
        // 增量更新：只更新变化的标的
        const updatedQuotes: Record<string, Quote> = {}
        
        for (const item of data.items) {
          if (item && item.symbol) {
            // 适配数据格式
            const adaptedQuote = this.adaptQuoteData(item)
            
            // 合并到缓存
            const symbol = adaptedQuote.symbol
            const existingQuote = this.dataCache[symbol]
            
            if (existingQuote) {
              // 合并增量数据
              this.dataCache[symbol] = { ...existingQuote, ...adaptedQuote } as Quote
            } else {
              // 新标的，直接添加
              this.dataCache[symbol] = adaptedQuote
            }
            
            updatedQuotes[symbol] = this.dataCache[symbol]
          }
        }
        
        // 如果有更新，通知回调
        if (Object.keys(updatedQuotes).length > 0) {
          this.callbacks.onQuotesUpdate?.(updatedQuotes)
        }
      } else if (data.items && Array.isArray(data.items)) {
        // 全量更新：替换整个缓存
        const quotesMap: Record<string, Quote> = {}
        
        for (const item of data.items) {
          if (item && item.symbol) {
            // 适配数据格式
            const adaptedQuote = this.adaptQuoteData(item)
            const symbol = adaptedQuote.symbol
            
            this.dataCache[symbol] = adaptedQuote
            quotesMap[symbol] = adaptedQuote
          }
        }
        
        // 通知回调
        if (Object.keys(quotesMap).length > 0) {
          this.callbacks.onQuotesUpdate?.(quotesMap)
        }
      } else if (data && typeof data === 'object' && !data.items) {
        // 兼容旧格式：直接是 quotes 对象
        const quotesMap: Record<string, Quote> = {}
        for (const [symbol, quote] of Object.entries(data)) {
          if (quote && typeof quote === 'object') {
            // 适配数据格式
            const adaptedQuote = this.adaptQuoteData(quote)
            this.dataCache[symbol] = adaptedQuote
            quotesMap[symbol] = adaptedQuote
          }
        }
        if (Object.keys(quotesMap).length > 0) {
          this.callbacks.onQuotesUpdate?.(quotesMap)
        }
      }
    } catch (error) {
      console.error('[ETF-WS] 处理报价消息失败:', error)
    }
  }

  /**
   * 订阅新的标的
   */
  public async subscribe(symbol: string, market: string): Promise<void> {
    if (!this.websocket || this.status !== WebSocketStatus.CONNECTED) {
      console.warn('[ETF-WS] WebSocket未连接，无法订阅')
      return
    }

    try {
      const message = await encodeProtocol(MessageType.SUBSCRIBE, {
        symbol,
        market
      })
      this.websocket.send(message)
    } catch (error) {
      console.error('[ETF-WS] 发送订阅消息失败:', error)
    }
  }

  /**
   * 取消订阅标的
   */
  public async unsubscribe(symbol: string, market: string): Promise<void> {
    if (!this.websocket || this.status !== WebSocketStatus.CONNECTED) {
      return
    }

    try {
      const message = await encodeProtocol(MessageType.UNSUBSCRIBE, {
        symbol,
        market
      })
      this.websocket.send(message)
      
      // 从缓存中移除
      const cacheKey = `${market}${symbol}`
      delete this.dataCache[cacheKey]
    } catch (error) {
      console.error('[ETF-WS] 发送取消订阅消息失败:', error)
    }
  }

  /**
   * 启动心跳
   */
  private startHeartbeat(): void {
    this.stopHeartbeat()
    this.heartbeatTimer = window.setInterval(async () => {
      if (this.websocket && this.status === WebSocketStatus.CONNECTED) {
        try {
          const heartbeat = await encodeProtocol(MessageType.HEARTBEAT, {
            timestamp: Date.now()
          })
          this.websocket.send(heartbeat)
        } catch (error) {
          console.error('[ETF-WS] 发送心跳失败:', error)
        }
      }
    }, this.heartbeatInterval)
  }

  /**
   * 停止心跳
   */
  private stopHeartbeat(): void {
    if (this.heartbeatTimer !== null) {
      clearInterval(this.heartbeatTimer)
      this.heartbeatTimer = null
    }
  }

  /**
   * 重置心跳计时器
   */
  private resetHeartbeat(): void {
    // 心跳响应时重置计时器（可选，当前实现是定时发送）
  }

  /**
   * 安排重连
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) {
      return // 已经在重连中
    }

    this.reconnectAttempts++
    const delay = this.reconnectDelay * Math.min(this.reconnectAttempts, 5)
    
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null
      if (this.symbols.length > 0) {
        this.connect(this.symbols)
      }
    }, delay)
  }

  public disconnect(): void {
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    
    this.stopHeartbeat()
    
    if (this.websocket) {
      // 只在WebSocket已打开或正在关闭时才关闭，避免在连接中关闭导致错误
      if (this.websocket.readyState === WebSocket.OPEN || this.websocket.readyState === WebSocket.CLOSING) {
        try {
          this.websocket.close(1000, '正常关闭')
        } catch (error) {
          console.warn('[ETF-WS] 关闭WebSocket时出错:', error)
        }
      } else if (this.websocket.readyState === WebSocket.CONNECTING) {
        // 如果正在连接中，等待一小段时间后再关闭
        setTimeout(() => {
          if (this.websocket && (this.websocket.readyState === WebSocket.OPEN || this.websocket.readyState === WebSocket.CLOSING)) {
            try {
              this.websocket.close(1000, '正常关闭')
            } catch (error) {
              console.warn('[ETF-WS] 延迟关闭WebSocket时出错:', error)
            }
          }
          this.websocket = null
        }, 100)
        return // 提前返回，避免立即设置为null
      }
      this.websocket = null
    }
    
    this.status = WebSocketStatus.DISCONNECTED
    this.symbols = []
    this.dataCache = {}
    this.cacheKey = ''
  }

  public getStatus(): WebSocketStatus {
    if (this.websocket) {
      switch (this.websocket.readyState) {
        case WebSocket.CONNECTING:
          return WebSocketStatus.CONNECTING
        case WebSocket.OPEN:
          return WebSocketStatus.CONNECTED
        case WebSocket.CLOSING:
        case WebSocket.CLOSED:
          return WebSocketStatus.DISCONNECTED
        default:
          return WebSocketStatus.DISCONNECTED
      }
    }
    return this.status
  }

  public isFallbackToHttp(): boolean {
    return false // WebSocket服务不需要HTTP回退
  }
}

// 获取基础URL的函数
function getBaseUrl(): string {
  const websocketUrl = import.meta.env.VITE_ETF_WEBSOCKET_URL
  const etfApiUrl = import.meta.env.VITE_ETF_API_URL
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
  const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
  
  // 优先使用环境变量中的WebSocket URL
  if (websocketUrl) {
    return websocketUrl
  }
  
  // 优先使用ETF专用API URL
  if (etfApiUrl) {
    try {
      const url = new URL(etfApiUrl)
      const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
      return `${wsProtocol}//${url.host}/api/etf/ws/quotes`
    } catch {
      // 如果解析失败，继续使用其他方法
    }
  }
  
  // 如果使用通用API_BASE_URL，需要转换为ETF服务端口
  if (apiBaseUrl) {
    try {
      const apiUrl = new URL(apiBaseUrl)
      const wsProtocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:'
      // 如果API_BASE_URL是8000，ETF服务在8003端口
      const etfPort = apiUrl.port === '8000' ? '8003' : (apiUrl.port || '8003')
      return `${wsProtocol}//${apiUrl.hostname}:${etfPort}/api/etf/ws/quotes`
    } catch {
      // 如果解析失败，继续使用默认值
    }
  }
  
  // 使用默认值
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const defaultHost = isDev ? 'localhost:8003' : window.location.host
  return `${wsProtocol}//${defaultHost}/api/etf/ws/quotes`
}

const baseUrl = getBaseUrl()
export const etfBatchQuotesWebSocketService = new EtfBatchQuotesWebSocketService(baseUrl)

