/**
 * 可转债 WebSocket 二进制协议服务（高性能版本）
 * 
 * 特性：
 * - 使用私有二进制协议，减少传输开销
 * - 支持增量更新，只处理变化的数据
 * - 支持数据压缩（gzip/zstd）
 * - 双向通信，支持动态订阅/取消订阅
 * - 自动重连和错误恢复
 */
import type { ConvertibleBondQuote } from '../types/cbTypes'
import { adaptCbQuote } from '../adapters/cbQuoteAdapter'
import { decodeProtocol, encodeProtocol, MessageType } from '@/core/protocols/websocketBinaryProtocol'

// WebSocket连接状态枚举
export enum WebSocketStatus {
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  DISCONNECTED = 'DISCONNECTED',
  ERROR = 'ERROR',
}

// WebSocket事件回调接口
export interface CbWebSocketCallbacks {
  onQuoteUpdate?: (quote: ConvertibleBondQuote) => void
  onQuotesUpdate?: (quotes: Record<string, ConvertibleBondQuote>) => void
  onOpen?: () => void
  onClose?: () => void
  onError?: (error: Error) => void
}

export class CbWebSocketBinaryService {
  private websocket: WebSocket | null = null
  private url: string
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED
  private callbacks: CbWebSocketCallbacks = {}
  private symbols: string[] = []
  
  // 增量更新缓存：存储每个标的的上一份完整数据
  private quoteCache: Record<string, ConvertibleBondQuote> = {}
  
  // 重连配置
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10
  private reconnectDelay = 1000
  private reconnectTimer: number | null = null
  
  // 心跳配置
  private heartbeatInterval: number | null = null
  private heartbeatDelay = 30000 // 30秒
  
  // 性能统计
  private stats = {
    messagesReceived: 0,
    messagesDecoded: 0,
    incrementalUpdates: 0,
    fullUpdates: 0,
    errors: 0,
    bytesReceived: 0,
    bytesSaved: 0, // 通过增量更新节省的字节数
  }

  constructor(url: string) {
    this.url = url
  }

  /**
   * 设置回调函数
   */
  public setCallbacks(callbacks: CbWebSocketCallbacks): void {
    this.callbacks = callbacks
  }

  /**
   * 连接到WebSocket服务器
   */
  public connect(symbols: string[]): void {
    // 参数验证
    if (!symbols || symbols.length === 0) {
      return
    }

    // 如果已经连接并且是相同的标的列表，直接返回
    if (
      this.websocket &&
      this.status === WebSocketStatus.CONNECTED &&
      JSON.stringify(this.symbols.sort()) === JSON.stringify(symbols.sort())
    ) {
      return
    }

    // 如果是不同的标的列表，先断开连接
    if (this.websocket && JSON.stringify(this.symbols.sort()) !== JSON.stringify(symbols.sort())) {
      this.disconnect()
    }

    this.symbols = [...symbols]
    this.status = WebSocketStatus.CONNECTING

    // 构建WebSocket URL
    const symbolsParam = symbols.join(',')
    const wsUrl = this.url.includes('?') 
      ? `${this.url}&symbols=${symbolsParam}`
      : `${this.url}?symbols=${symbolsParam}`

    // 转换为WebSocket URL（如果当前是SSE URL）
    const finalUrl = wsUrl
      .replace(/^https?:\/\//, window.location.protocol === 'https:' ? 'wss://' : 'ws://')
      .replace('/sse/', '/ws/')

    try {
      this.websocket = new WebSocket(finalUrl)
      this.websocket.binaryType = 'arraybuffer' // 重要：接收二进制数据

      this.websocket.onopen = () => {
        this.status = WebSocketStatus.CONNECTED
        this.reconnectAttempts = 0
        this.startHeartbeat()
        this.callbacks.onOpen?.()
      }

      this.websocket.onmessage = async (event) => {
        try {
          // 接收二进制数据
          const buffer = event.data instanceof ArrayBuffer 
            ? event.data 
            : (event.data as Blob).arrayBuffer()
          
          const arrayBuffer = buffer instanceof Promise ? await buffer : buffer
          this.stats.bytesReceived += arrayBuffer.byteLength

          // 解码二进制协议
          const { messageType, data, isCompressed, isIncremental } = await decodeProtocol(arrayBuffer)
          this.stats.messagesDecoded++

          // 处理不同类型的消息
          switch (messageType) {
            case MessageType.QUOTE:
              await this.handleQuoteMessage(data, isIncremental)
              break
            case MessageType.HEARTBEAT:
              // 心跳响应，无需处理
              break
            case MessageType.ERROR:
              this.handleErrorMessage(data)
              break
            default:
              console.warn('[CbWebSocket] 未知消息类型:', messageType)
          }
        } catch (error) {
          this.stats.errors++
          console.error('[CbWebSocket] 消息处理失败:', error)
          this.callbacks.onError?.(error as Error)
        }
      }

      this.websocket.onerror = (error) => {
        this.status = WebSocketStatus.ERROR
        this.stats.errors++
        console.error('[CbWebSocket] WebSocket错误:', error)
        this.callbacks.onError?.(new Error('WebSocket连接错误'))
      }

      this.websocket.onclose = (event) => {
        this.status = WebSocketStatus.DISCONNECTED
        this.stopHeartbeat()
        this.callbacks.onClose?.()

        // 自动重连（如果不是正常关闭）
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect()
        }
      }
    } catch (error) {
      console.error('[CbWebSocket] 连接创建失败:', error)
      this.callbacks.onError?.(error as Error)
    }
  }

  /**
   * 处理报价消息
   */
  private async handleQuoteMessage(data: any, isIncremental: boolean): Promise<void> {
    try {
      if (isIncremental) {
        // 增量更新：合并到缓存
        this.stats.incrementalUpdates++
        
        if (data.items && Array.isArray(data.items)) {
          // 批量增量更新
          const updatedQuotes: Record<string, ConvertibleBondQuote> = {}
          
          for (const item of data.items) {
            const symbol = item.symbol || item.code || ''
            if (!symbol) continue

            // 合并增量更新到缓存
            const cachedQuote = this.quoteCache[symbol] || {} as ConvertibleBondQuote
            const mergedQuote = { ...cachedQuote, ...item }
            const adapted = adaptCbQuote(mergedQuote)
            
            this.quoteCache[symbol] = adapted
            updatedQuotes[symbol] = adapted
          }

          // 通知回调
          if (Object.keys(updatedQuotes).length > 0) {
            this.callbacks.onQuotesUpdate?.(updatedQuotes)
            
            // 如果只有一个标的，也调用单标的回调
            const symbols = Object.keys(updatedQuotes)
            if (symbols.length === 1) {
              this.callbacks.onQuoteUpdate?.(updatedQuotes[symbols[0]])
            }
          }
        }
      } else {
        // 全量更新：替换缓存
        this.stats.fullUpdates++
        
        if (data.items && Array.isArray(data.items)) {
          // 批量全量更新
          const updatedQuotes: Record<string, ConvertibleBondQuote> = {}
          
          for (const item of data.items) {
            const symbol = item.symbol || item.code || ''
            if (!symbol) continue

            const adapted = adaptCbQuote(item)
            this.quoteCache[symbol] = adapted
            updatedQuotes[symbol] = adapted
          }

          // 通知回调
          if (Object.keys(updatedQuotes).length > 0) {
            this.callbacks.onQuotesUpdate?.(updatedQuotes)
            
            // 如果只有一个标的，也调用单标的回调
            const symbols = Object.keys(updatedQuotes)
            if (symbols.length === 1) {
              this.callbacks.onQuoteUpdate?.(updatedQuotes[symbols[0]])
            }
          }
        } else if (data.symbol || data.code) {
          // 单个标的全量更新
          const adapted = adaptCbQuote(data)
          this.quoteCache[adapted.symbol] = adapted
          this.callbacks.onQuoteUpdate?.(adapted)
        }
      }
      
      this.stats.messagesReceived++
    } catch (error) {
      console.error('[CbWebSocket] 报价消息处理失败:', error)
      this.callbacks.onError?.(error as Error)
    }
  }

  /**
   * 处理错误消息
   */
  private handleErrorMessage(data: any): void {
    const errorMsg = data.error || data.message || '未知错误'
    console.error('[CbWebSocket] 服务器错误:', errorMsg)
    this.callbacks.onError?.(new Error(errorMsg))
  }

  /**
   * 发送订阅消息
   */
  public async subscribe(symbol: string, market: string): Promise<void> {
    if (!this.websocket || this.status !== WebSocketStatus.CONNECTED) {
      console.warn('[CbWebSocket] 未连接，无法订阅')
      return
    }

    try {
      const message = await encodeProtocol(MessageType.SUBSCRIBE, { symbol, market })
      this.websocket.send(message)
    } catch (error) {
      console.error('[CbWebSocket] 订阅失败:', error)
    }
  }

  /**
   * 发送取消订阅消息
   */
  public async unsubscribe(symbol: string, market: string): Promise<void> {
    if (!this.websocket || this.status !== WebSocketStatus.CONNECTED) {
      return
    }

    try {
      const message = await encodeProtocol(MessageType.UNSUBSCRIBE, { symbol, market })
      this.websocket.send(message)
      
      // 清除缓存
      delete this.quoteCache[symbol]
    } catch (error) {
      console.error('[CbWebSocket] 取消订阅失败:', error)
    }
  }

  /**
   * 启动心跳
   */
  private startHeartbeat(): void {
    this.stopHeartbeat()
    
    this.heartbeatInterval = window.setInterval(async () => {
      if (this.websocket && this.status === WebSocketStatus.CONNECTED) {
        try {
          const message = await encodeProtocol(MessageType.HEARTBEAT, { timestamp: Date.now() })
          this.websocket.send(message)
        } catch (error) {
          console.error('[CbWebSocket] 心跳发送失败:', error)
        }
      }
    }, this.heartbeatDelay)
  }

  /**
   * 停止心跳
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval !== null) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
  }

  /**
   * 安排重连
   */
  private scheduleReconnect(): void {
    if (this.reconnectTimer !== null) {
      return
    }

    this.reconnectAttempts++
    const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 30000)
    
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null
      if (this.symbols.length > 0) {
        this.connect(this.symbols)
      }
    }, delay)
  }

  /**
   * 断开WebSocket连接
   */
  public disconnect(): void {
    this.stopHeartbeat()
    
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    if (this.websocket) {
      this.websocket.close(1000, '正常关闭')
      this.websocket = null
    }

    this.status = WebSocketStatus.DISCONNECTED
    this.symbols = []
    this.quoteCache = {}
  }

  /**
   * 获取当前连接状态
   */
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
      }
    }
    return this.status
  }

  /**
   * 获取性能统计
   */
  public getStats() {
    return {
      ...this.stats,
      cacheSize: Object.keys(this.quoteCache).length,
      reconnectAttempts: this.reconnectAttempts,
    }
  }

  /**
   * 清除统计
   */
  public clearStats(): void {
    this.stats = {
      messagesReceived: 0,
      messagesDecoded: 0,
      incrementalUpdates: 0,
      fullUpdates: 0,
      errors: 0,
      bytesReceived: 0,
      bytesSaved: 0,
    }
  }
}

// 创建可转债WebSocket二进制协议服务实例
// 统一使用相对路径 /api/cb/ws/quotes，通过代理转发到后端
const wsUrl = '/api/cb/ws/quotes'
export const cbWebSocketBinaryService = new CbWebSocketBinaryService(wsUrl)
