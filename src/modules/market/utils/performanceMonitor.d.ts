/**
 * 性能监控工具
 */
interface PerformanceEntry {
    name: string;
    startTime: number;
    endTime?: number;
    duration?: number;
}
declare class PerformanceMonitor {
    private entries;
    private enabled;
    /**
     * 开始性能监控
     */
    start(name: string): void;
    /**
     * 结束性能监控
     */
    end(name: string): number | undefined;
    /**
     * 测量函数执行时间
     */
    measure<T>(name: string, fn: () => T): T;
    /**
     * 测量异步函数执行时间
     */
    measureAsync<T>(name: string, fn: () => Promise<T>): Promise<T>;
    /**
     * 获取所有性能条目
     */
    getEntries(): PerformanceEntry[];
    /**
     * 清理所有条目
     */
    clear(): void;
}
export declare const performanceMonitor: PerformanceMonitor;
export declare function measurePerformance(name?: string): (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
export declare function measureAsyncPerformance(name?: string): (target: any, propertyKey: string, descriptor: PropertyDescriptor) => PropertyDescriptor;
export {};
