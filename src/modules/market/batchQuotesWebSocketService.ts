/**
 * 股票市场批量报价WebSocket服务（二进制协议）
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

export interface BatchQuotesWsCallbacks extends BatchQuotesCallbacks<Quote> {}

export class BatchQuotesWebSocketService {
  private websocket: WebSocket | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: BatchQuotesWsCallbacks = {}
  private symbols: string[] = []
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private reconnectTimer: number | null = null
  private heartbeatTimer: number | null = null
  private heartbeatInterval = 30000 // 30秒心跳
  private fallbackToSSE = false // 是否回退到SSE
  
  // 增量更新缓存：存储每个连接的完整数据快照
  private dataCache: Record<string, Quote> = {}
  private cacheKey: string = ''

  constructor(url: string) {
    this.url = url
  }

  public setCallbacks(callbacks: BatchQuotesWsCallbacks): void {
    this.callbacks = callbacks
  }

  public connect(symbols: string[]): void {
    // 统一规范symbols格式：后端期望纯代码，如 000001，而不是 SZ000001
    const normalizedSymbols = symbols
      .map(symbol => {
        if (!symbol) return ''
        if ((symbol.startsWith('SZ') || symbol.startsWith('SH')) && symbol.length > 2) {
          return symbol.slice(2)
        }
        return symbol
      })
      .filter(Boolean) as string[]

    // 如果已经连接并且是相同的标的列表，直接返回
    if (this.websocket && 
        this.status === WebSocketStatus.CONNECTED && 
        JSON.stringify(this.symbols.sort()) === JSON.stringify(normalizedSymbols.sort())) {
      return
    }
    
    // 如果是不同的标的列表，先断开连接
    if (this.websocket && JSON.stringify(this.symbols.sort()) !== JSON.stringify(normalizedSymbols.sort())) {
      this.disconnect()
    }

    this.symbols = [...normalizedSymbols]
    this.status = WebSocketStatus.CONNECTING
    this.cacheKey = `stock:quotes:${normalizedSymbols.sort().join(',')}`
    
    // 构建WebSocket URL
    const symbolsParam = normalizedSymbols.join(',')
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    let wsUrl: string
    
    // 如果 this.url 已经是完整的 WebSocket URL（从 getBaseUrl() 返回），直接使用
    if (this.url.startsWith('ws://') || this.url.startsWith('wss://')) {
      // 已经是完整的 WebSocket URL，只需要添加 symbols 参数
      try {
        const urlObj = new URL(this.url)
        // 强制检查：如果路径包含 /api/stock/ 或 /api/market/，且端口是 8000 或没有端口，转换为 8001
        if ((urlObj.pathname.includes('/api/stock/') || urlObj.pathname.includes('/api/market/')) && 
            (urlObj.port === '8000' || (!urlObj.port && urlObj.hostname === 'localhost'))) {
          urlObj.port = '8001'
        }
        // 确保路径是 /api/stock/ 而不是 /api/market/
        if (urlObj.pathname.includes('/api/market/')) {
          urlObj.pathname = urlObj.pathname.replace('/api/market/', '/api/stock/')
        }
        // 添加或更新 symbols 参数
        urlObj.searchParams.set('symbols', symbolsParam)
        wsUrl = urlObj.toString()
      } catch (error) {
        console.error('[Stock-WS] URL解析失败:', error, '原URL:', this.url)
        // 如果解析失败，直接使用原URL并添加参数
        const separator = this.url.includes('?') ? '&' : '?'
        wsUrl = `${this.url}${separator}symbols=${symbolsParam}`
      }
    } else if (this.url.startsWith('/')) {
      // 相对路径，从API基础URL获取正确的host（开发和生产环境都直接连接后端）
      const stockApiUrl = import.meta.env.VITE_STOCK_API_URL
      const stockServiceUrl = import.meta.env.VITE_STOCK_SERVICE_URL
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
      try {
        let apiUrl: URL
        if (stockApiUrl) {
          apiUrl = new URL(stockApiUrl)
        } else if (stockServiceUrl) {
          apiUrl = new URL(stockServiceUrl)
        } else if (apiBaseUrl) {
          apiUrl = new URL(apiBaseUrl)
          // 如果API_BASE_URL是8000，股票服务在8001端口
          if (apiUrl.port === '8000') {
            apiUrl.port = '8001'
          } else if (!apiUrl.port) {
            apiUrl.port = '8001'
          }
        } else {
          // 使用默认值
          const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
          const defaultHost = isDev ? 'localhost:8001' : window.location.host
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
        const defaultHost = isDev ? 'localhost:8001' : window.location.host
        wsUrl = `${wsProtocol}//${defaultHost}${this.url}?symbols=${symbolsParam}`
      }
    } else if (this.url.startsWith('http://') || this.url.startsWith('https://')) {
      // 已经是WebSocket URL，但需要检查端口是否正确
      try {
        const urlObj = new URL(this.url)
        // 如果端口是8000，转换为8001（股票服务端口）
        if (urlObj.port === '8000' && urlObj.pathname.includes('/api/stock/')) {
          urlObj.port = '8001'
        }
        wsUrl = `${urlObj.toString()}?symbols=${symbolsParam}`
      } catch {
        // 如果解析失败，直接使用原URL
        wsUrl = `${this.url}?symbols=${symbolsParam}`
      }
    } else if (this.url.startsWith('http://') || this.url.startsWith('https://')) {
      // HTTP/HTTPS URL，转换为WebSocket
      try {
        const urlObj = new URL(this.url)
        // 如果端口是8000，转换为8001（股票服务端口）
        if (urlObj.port === '8000' && urlObj.pathname.includes('/api/stock/')) {
          urlObj.port = '8001'
        } else if (!urlObj.port && urlObj.pathname.includes('/api/stock/')) {
          urlObj.port = '8001'
        }
        urlObj.protocol = urlObj.protocol === 'https:' ? 'wss:' : 'ws:'
        urlObj.pathname = urlObj.pathname
          .replace('/sse/', '/ws/')
          .replace('/api/stock/sse/', '/api/stock/ws/')
          .replace('/api/market/sse/', '/api/market/ws/')
        urlObj.searchParams.set('symbols', symbolsParam)
        wsUrl = urlObj.toString()
      } catch {
        // 如果解析失败，使用字符串替换
        wsUrl = this.url.replace(/^https?:\/\//, wsProtocol === 'wss:' ? 'wss://' : 'ws://')
          .replace('/sse/', '/ws/')
          .replace('/api/stock/sse/', '/api/stock/ws/')
          .replace('/api/market/sse/', '/api/market/ws/')
        if (!wsUrl.includes('?')) {
          wsUrl = `${wsUrl}?symbols=${symbolsParam}`
        } else {
          wsUrl = `${wsUrl}&symbols=${symbolsParam}`
        }
      }
    } else {
      // 其他情况，直接使用原URL（可能是相对路径或其他格式）
      const separator = this.url.includes('?') ? '&' : '?'
      wsUrl = `${this.url}${separator}symbols=${symbolsParam}`
    }
    
    // 确保统一使用 /api/stock/ 路径，并检查端口
    if (wsUrl.includes('/api/market/')) {
      wsUrl = wsUrl.replace('/api/market/', '/api/stock/')
    }
    
    // 最后检查：如果路径包含 /api/stock/ 且端口是 8000，强制转换为 8001
    try {
      const finalUrlObj = new URL(wsUrl)
      if (finalUrlObj.pathname.includes('/api/stock/') && 
          (finalUrlObj.port === '8000' || (!finalUrlObj.port && finalUrlObj.hostname === 'localhost'))) {
        finalUrlObj.port = '8001'
        wsUrl = finalUrlObj.toString()
      }
    } catch {
      // 如果解析失败，忽略（可能已经是正确的格式）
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
                console.warn('[Stock-WS] 收到空数据响应，标的可能不存在或数据源暂时无法获取:', data)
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
          console.error('[Stock-WS] 消息解码失败:', error)
          this.callbacks.onError?.(error as Error)
        }
      }
      
      this.websocket.onerror = (error) => {
        console.error('[Stock-WS] WebSocket错误:', error)
        this.status = WebSocketStatus.ERROR
        // 如果连接失败，标记为需要回退
        if (this.websocket?.readyState === WebSocket.CLOSED) {
          this.fallbackToSSE = true
          this.callbacks.onError?.(new Error('WebSocket连接失败，请使用SSE或HTTP'))
        } else {
          this.callbacks.onError?.(new Error('WebSocket连接错误'))
        }
      }
      
      this.websocket.onclose = (event) => {
        this.status = WebSocketStatus.DISCONNECTED
        this.stopHeartbeat()
        this.callbacks.onClose?.()
        
        // 如果不是正常关闭（1000），且不是主动关闭
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          // 如果连接被拒绝（1006）或服务器错误，标记为需要回退
          if (event.code === 1006 || event.code >= 1002) {
            this.fallbackToSSE = true
          }
          this.scheduleReconnect()
        }
      }
    } catch (error) {
      console.error('[Stock-WS] WebSocket连接创建失败:', error)
      this.status = WebSocketStatus.ERROR
      this.callbacks.onError?.(new Error('WebSocket连接创建失败'))
    }
  }

  /**
   * 适配报价数据格式（将后端字段映射到前端字段）
   */
  private adaptQuoteData(item: any): Quote {
    return {
      ...item,
      // 字段映射：后端返回 last_price，前端使用 last
      last: item.last_price || item.lastPrice || item.last || 0,
      // 确保 pre_close 字段存在
      pre_close: item.pre_close || item.preClose || item.prevClose || 0,
      // 确保其他字段也存在
      open: item.open || item.open_price || 0,
      high: item.high || item.high_price || 0,
      low: item.low || item.low_price || 0,
      volume: item.volume || 0,
      amount: item.amount || 0,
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
            // 生成key：优先使用 market+symbol，如果 symbol 已经包含市场前缀则直接使用
            let symbol = item.symbol
            let key = symbol
            if (item.market && !symbol.startsWith(item.market)) {
              key = `${item.market}${symbol}`
            }
            
            // 适配数据格式
            const adaptedQuote = this.adaptQuoteData(item)
            
            // 合并到缓存
            const existingQuote = this.dataCache[key]
            
            if (existingQuote) {
              // 合并增量数据
              this.dataCache[key] = { ...existingQuote, ...adaptedQuote } as Quote
            } else {
              // 新标的，直接添加
              this.dataCache[key] = adaptedQuote
            }
            
            updatedQuotes[key] = this.dataCache[key]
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
            let symbol = item.symbol
            let key = symbol
            if (item.market && !symbol.startsWith(item.market)) {
              key = `${item.market}${symbol}`
            }
            
            // 适配数据格式
            const adaptedQuote = this.adaptQuoteData(item)
            
            this.dataCache[key] = adaptedQuote
            quotesMap[key] = adaptedQuote
          }
        }
        
        // 通知回调
        if (Object.keys(quotesMap).length > 0) {
          this.callbacks.onQuotesUpdate?.(quotesMap)
        }
      } else if (data && typeof data === 'object' && !data.items) {
        // 兼容旧格式：直接是 quotes 对象
        const quotesMap: Record<string, Quote> = {}
        for (const [key, quote] of Object.entries(data)) {
          if (quote && typeof quote === 'object') {
            // 适配数据格式
            const adaptedQuote = this.adaptQuoteData(quote)
            this.dataCache[key] = adaptedQuote
            quotesMap[key] = adaptedQuote
          }
        }
        if (Object.keys(quotesMap).length > 0) {
          this.callbacks.onQuotesUpdate?.(quotesMap)
        }
      }
    } catch (error) {
      console.error('[Stock-WS] 处理报价消息失败:', error)
    }
  }

  /**
   * 订阅新的标的
   */
  public async subscribe(symbol: string, market: string): Promise<void> {
    if (!this.websocket || this.status !== WebSocketStatus.CONNECTED) {
      console.warn('[Stock-WS] WebSocket未连接，无法订阅')
      return
    }

    try {
      const message = await encodeProtocol(MessageType.SUBSCRIBE, {
        symbol,
        market
      })
      this.websocket.send(message)
    } catch (error) {
      console.error('[Stock-WS] 发送订阅消息失败:', error)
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
      console.error('[Stock-WS] 发送取消订阅消息失败:', error)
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
          console.error('[Stock-WS] 发送心跳失败:', error)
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
          console.warn('[Stock-WS] 关闭WebSocket时出错:', error)
        }
      } else if (this.websocket.readyState === WebSocket.CONNECTING) {
        // 如果正在连接中，等待一小段时间后再关闭
        setTimeout(() => {
          if (this.websocket && (this.websocket.readyState === WebSocket.OPEN || this.websocket.readyState === WebSocket.CLOSING)) {
            try {
              this.websocket.close(1000, '正常关闭')
            } catch (error) {
              console.warn('[Stock-WS] 延迟关闭WebSocket时出错:', error)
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
    return this.fallbackToSSE // 如果WebSocket失败，需要回退
  }
  
  public shouldFallbackToSSE(): boolean {
    return this.fallbackToSSE
  }
}

// 创建服务实例
function getBaseUrl(): string {
  const stockServiceUrl = import.meta.env.VITE_STOCK_SERVICE_URL
  const stockApiUrl = import.meta.env.VITE_STOCK_API_URL
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL
  const websocketUrl = import.meta.env.VITE_WEBSOCKET_URL_BATCH
  
  // 优先使用环境变量中的WebSocket URL
  if (websocketUrl) {
    // 检查并转换端口
    try {
      const urlObj = new URL(websocketUrl)
      if ((urlObj.pathname.includes('/api/stock/') || urlObj.pathname.includes('/api/market/')) && 
          (urlObj.port === '8000' || (!urlObj.port && urlObj.hostname === 'localhost'))) {
        urlObj.port = '8001'
        return urlObj.toString()
      }
    } catch {
      // 如果解析失败，直接返回原URL
    }
    return websocketUrl
  }
  
  // 优先使用股票专用API URL
  if (stockApiUrl) {
    try {
      const url = new URL(stockApiUrl)
      const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
      // 确保端口正确：如果是 8000 或没有端口，使用 8001
      let port = url.port
      if (url.port === '8000' || (!url.port && url.hostname === 'localhost')) {
        port = '8001'
      }
      const host = port ? `${url.hostname}:${port}` : url.host
      const baseUrl = `${wsProtocol}//${host}/api/stock/ws/quotes`
      return baseUrl
    } catch {
      // 如果解析失败，继续使用其他方法
    }
  }
  
  // 优先使用股票服务URL
  if (stockServiceUrl) {
    try {
      const url = new URL(stockServiceUrl)
      const wsProtocol = url.protocol === 'https:' ? 'wss:' : 'ws:'
      // 确保端口正确：如果是 8000 或没有端口，使用 8001
      let port = url.port
      if (url.port === '8000' || (!url.port && url.hostname === 'localhost')) {
        port = '8001'
      }
      const host = port ? `${url.hostname}:${port}` : url.host
      const baseUrl = `${wsProtocol}//${host}/api/stock/ws/quotes`
      return baseUrl
    } catch {
      // 如果解析失败，继续使用其他方法
    }
  }
  
  // 如果使用通用API_BASE_URL，需要转换为股票服务端口
  if (apiBaseUrl) {
    try {
      const apiUrl = new URL(apiBaseUrl)
      // 如果 API_BASE_URL 是 8000 或没有端口，股票服务在 8001 端口
      let stockPort = '8001'
      if (apiUrl.port === '8000') {
        stockPort = '8001'
      } else if (apiUrl.port) {
        stockPort = apiUrl.port
      } else if (apiUrl.hostname === 'localhost') {
        stockPort = '8001'
      }
      const wsProtocol = apiUrl.protocol === 'https:' ? 'wss:' : 'ws:'
      const baseUrl = `${wsProtocol}//${apiUrl.hostname}:${stockPort}/api/stock/ws/quotes`
      return baseUrl
    } catch (error) {
      console.error('[Stock-WS] API_BASE_URL 解析失败:', error, '原始值:', apiBaseUrl)
      // 如果解析失败，继续使用默认值
    }
  }
  
  // 使用默认值
  const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development'
  const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  const defaultHost = isDev ? 'localhost:8001' : window.location.host
  const defaultUrl = `${wsProtocol}//${defaultHost}/api/stock/ws/quotes`
  return defaultUrl
}

const baseUrl = getBaseUrl()
export const batchQuotesWebSocketService = new BatchQuotesWebSocketService(baseUrl)

