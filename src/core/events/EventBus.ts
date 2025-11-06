/**
 * 事件总线
 * 实现发布订阅模式，用于模块间松耦合通信
 */

type EventHandler = (...args: any[]) => void
type EventHandlers = Map<string | symbol, Set<EventHandler>>

/**
 * 事件总线类
 */
class EventBus {
  private handlers: EventHandlers = new Map()

  /**
   * 订阅事件
   */
  on(event: string | symbol, handler: EventHandler): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set())
    }
    this.handlers.get(event)!.add(handler)

    // 返回取消订阅函数
    return () => {
      this.off(event, handler)
    }
  }

  /**
   * 取消订阅事件
   */
  off(event: string | symbol, handler: EventHandler): void {
    const handlers = this.handlers.get(event)
    if (handlers) {
      handlers.delete(handler)
      if (handlers.size === 0) {
        this.handlers.delete(event)
      }
    }
  }

  /**
   * 发布事件
   */
  emit(event: string | symbol, ...args: any[]): void {
    const handlers = this.handlers.get(event)
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(...args)
        } catch (error) {
          console.error(`Error in event handler for ${String(event)}:`, error)
        }
      })
    }
  }

  /**
   * 订阅一次事件
   */
  once(event: string | symbol, handler: EventHandler): void {
    const onceHandler = (...args: any[]) => {
      handler(...args)
      this.off(event, onceHandler)
    }
    this.on(event, onceHandler)
  }

  /**
   * 清空所有事件监听
   */
  clear(): void {
    this.handlers.clear()
  }

  /**
   * 清空指定事件的所有监听
   */
  clearEvent(event: string | symbol): void {
    this.handlers.delete(event)
  }
}

// 导出单例实例
export const eventBus = new EventBus()

// 导出类型
export type { EventBus }

