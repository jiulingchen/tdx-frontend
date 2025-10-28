export interface MonitorState {
    metrics: any;
    cacheStats: any;
    errors: any[];
    loading: boolean;
    error: string | null;
}
export declare const useMonitorStore: import("pinia").StoreDefinition<"monitor", MonitorState, {}, {
    refresh(): Promise<void>;
    clearCache(): Promise<void>;
}>;
