export declare function debounce<T extends (...args: any[]) => any>(func: T, wait: number): (...args: Parameters<T>) => void;
export declare function throttle<T extends (...args: any[]) => any>(func: T, limit: number): (...args: Parameters<T>) => void;
export declare class DataPreloader {
    private cache;
    private loading;
    preload<T>(key: string, loader: () => Promise<T>, ttl?: number): Promise<T>;
    clear(key?: string): void;
}
export declare function useVirtualScroll(items: any[], itemHeight: number, containerHeight: number): {
    visibleItems: import("vue").ComputedRef<any[]>;
    totalHeight: import("vue").ComputedRef<number>;
    updateScrollTop: (newScrollTop: number) => void;
};
export declare class PerformanceMonitor {
    private metrics;
    startTiming(label: string): () => void;
    getAverageTime(label: string): number;
    getMetrics(): Record<string, {
        average: number;
        count: number;
    }>;
    clear(): void;
}
export declare function useLazyComponent(loader: () => Promise<any>): {
    component: import("vue").Ref<null, null>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<Error | null, Error | null>;
    load: () => Promise<void>;
};
export declare function useBatchUpdate(): {
    scheduleUpdate: (key: string, updateFn: () => void) => void;
    hasPendingUpdate: (key: string) => boolean;
};
