// 股票实时K线SSE服务
import type { Schemas } from '@/types/generated/api-types'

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

export interface RealtimeBarsWsCallbacks {
  onBarsUpdate?: (bars: Bar[], name?: string) => void
  onError?: (error: Error) => void
  onOpen?: () => void
  onClose?: () => void
}

// 实时K线SSE服务类（使用 EventSource）
export class RealtimeBarsWsService {
  private eventSource: EventSource | null = null;
  private url = '';
  private status: WebSocketStatus = WebSocketStatus.DISCONNECTED;
  private symbol: string = '';
  private market: string = '';
  private period: string = '1m';
  private limit: number = 200;
  private fallbackToHttp = false;
  private callbacks: RealtimeBarsWsCallbacks = {};
  
  constructor() {
    this.updateUrl();
    
    // 开发环境下的调试日志已移除，避免污染控制台输出
  }
  
  // 更新URL的方法，确保总是使用正确的URL
  private updateUrl(): void {
    const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
    
    if (isDev) {
      // 开发环境：直接使用 /api/stock/sse/realtime-bars（实际的后端路由）
      this.url = '/api/stock/sse/realtime-bars';
    } else {
      // 生产环境：使用绝对路径
      this.url = `${window.location.protocol}//${window.location.host}/api/stock/sse/realtime-bars`;
    }
  }
  
  public setCallbacks(callbacks: RealtimeBarsWsCallbacks): void {
    this.callbacks = callbacks;
  }

  // 连接到SSE服务器
  public connect(symbol: string, market: string, period: string = '1m', limit: number = 200): void {
    // 确保URL是最新的
    this.updateUrl();
    
    // 参数验证：如果 symbol 或 market 为空，则不连接
    if (!symbol || !market || symbol === 'null' || market === 'null' || !symbol.trim() || !market.trim()) {
      console.error('[RealtimeBarsSSE] 连接失败: 无效的参数', { symbol, market });
      return;
    }

    // 重置fallback标志
    this.fallbackToHttp = false;
    
    // 如果已经连接到相同的标的和周期，直接返回
    if (this.eventSource && 
        this.status === WebSocketStatus.CONNECTED && 
        this.symbol === symbol && 
        this.market === market && 
        this.period === period && 
        this.limit === limit) {
      return;
    }
    
    // 如果已经连接但参数不同，先断开连接
    if (this.eventSource) {
      this.disconnect();
    }

    this.symbol = symbol;
    this.market = market;
    this.period = period;
    this.limit = limit;
    this.status = WebSocketStatus.CONNECTING;
    
    // 构建URL参数
    const params = new URLSearchParams({
      symbol,
      market,
      category: period,
      limit: limit.toString()
    });
    
    // 构建完整URL，确保正确处理相对和绝对URL
    let fullUrl: string;
    
    if (this.url.startsWith('http')) {
      fullUrl = `${this.url}?${params.toString()}`;
    } else if (this.url.startsWith('/')) {
      // 处理以/开头的相对路径
      fullUrl = `${window.location.origin}${this.url}?${params.toString()}`;
    } else {
      // 处理其他情况
      fullUrl = `${window.location.origin}/api/stock/sse/realtime-bars?${params.toString()}`;
    }
    
    try {
      this.eventSource = new EventSource(fullUrl);
    } catch (error) {
      console.error('❌ 创建SSE连接失败:', error);
      this.status = WebSocketStatus.ERROR;
      this.fallbackToHttp = true;
      this.callbacks.onError?.(new Error(`SSE连接创建失败: ${error instanceof Error ? error.message : String(error)}`));
      return;
    }

    this.eventSource.onopen = () => {
      this.status = WebSocketStatus.CONNECTED;
      this.fallbackToHttp = false;
      this.callbacks.onOpen?.();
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
      this.status = WebSocketStatus.ERROR;
      console.error('❌ SSE error:', error);
      
      // 检查 EventSource 状态
      if (!this.eventSource) {
        console.error('[RealtimeBarsSSE] EventSource 未初始化');
        this.callbacks.onError?.(new Error('SSE连接未初始化'));
        return;
      }
      
      const state = this.eventSource.readyState;
      
      if (state === EventSource.CLOSED) {
        this.fallbackToHttp = true;
        const errorMessage = `SSE连接关闭 (${this.url})，已回退到HTTP模式`;
        console.error(`[RealtimeBarsSSE] ${errorMessage}`);
        this.callbacks.onError?.(new Error(errorMessage));
        this.disconnect();
      } else if (state === EventSource.CONNECTING) {
        const errorMessage = `SSE连接中... (${this.url})`;
      } else if (state === EventSource.OPEN) {
        // 连接已建立，但触发了错误事件
        console.error(`[RealtimeBarsSSE] 连接已建立但发生错误: ${error}`);
        this.callbacks.onError?.(new Error(`SSE连接错误: ${error}`));
      }
    };
    
    // 添加自定义错误处理
    this.eventSource.addEventListener('error', (event: Event) => {
      console.error('[RealtimeBarsSSE] 自定义错误事件:', event);
    });

    // EventSource 自动处理重连，不需要手动实现
  }

  // 获取状态字符串
  private getStatusString(state: number): string {
    switch (state) {
      case EventSource.CONNECTING: return 'CONNECTING';
      case EventSource.OPEN: return 'OPEN';
      case EventSource.CLOSED: return 'CLOSED';
      default: return `UNKNOWN(${state})`;
    }
  }

  // 断开连接
  public disconnect(clearSymbol: boolean = false): void {
    const wasConnected = this.status === WebSocketStatus.CONNECTED;
    
    // 如果是要清空symbol（组件卸载），设置fallbackToHttp标志，防止重连
    if (clearSymbol) {
      this.fallbackToHttp = true;
    }
    
    // 关闭并清理EventSource
    if (this.eventSource) {
      try {
        this.eventSource.close();
      } catch (error) {
        console.error('[RealtimeBarsSSE] 关闭EventSource时出错:', error);
      } finally {
        this.eventSource = null;
      }
    }
    
    this.status = WebSocketStatus.DISCONNECTED;
    
    // 只有在明确需要清空时才清空 symbol 和 market（例如组件卸载时）
    if (clearSymbol) {
      this.symbol = '';
      this.market = '';
      this.period = '1m';
    }
    
    // 如果之前是已连接状态，触发onClose回调
    if (wasConnected) {
      this.callbacks.onClose?.();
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

// 导出单例实例（不推荐使用，推荐使用ServiceInitializer）
// 新代码应该通过serviceRegistry获取实例
export const realtimeBarsWsService = new RealtimeBarsWsService();
