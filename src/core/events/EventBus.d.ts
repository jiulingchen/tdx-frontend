/**
 * 事件总线
 * 实现发布订阅模式，用于模块间松耦合通信
 */
type EventHandler = (...args: any[]) => void;
/**
 * 事件总线类
 */
declare class EventBus {
    private handlers;
    /**
     * 订阅事件
     */
    on(event: string | symbol, handler: EventHandler): () => void;
    /**
     * 取消订阅事件
     */
    off(event: string | symbol, handler: EventHandler): void;
    /**
     * 发布事件
     */
    emit(event: string | symbol, ...args: any[]): void;
    /**
     * 订阅一次事件
     */
    once(event: string | symbol, handler: EventHandler): void;
    /**
     * 清空所有事件监听
     */
    clear(): void;
    /**
     * 清空指定事件的所有监听
     */
    clearEvent(event: string | symbol): void;
}
export declare const eventBus: EventBus;
export type { EventBus };
