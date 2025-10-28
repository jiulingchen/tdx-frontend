import type { MarketOverviewData } from './MarketOverview.types';
/**
 * 通用市场概览组合式函数
 * @param initialData 初始数据
 */
export declare function useMarketOverview<T extends MarketOverviewData>(initialData?: T): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: [T | null] extends [import("vue").Ref<any, any>] ? import("@vue/shared").IfAny<import("vue").Ref<any, any> & T, import("vue").Ref<import("vue").Ref<any, any> & T, import("vue").Ref<any, any> & T>, import("vue").Ref<any, any> & T> : import("vue").Ref<import("vue").UnwrapRef<T> | null, T | import("vue").UnwrapRef<T> | null>;
    hasData: import("vue").ComputedRef<boolean>;
    setData: (newData: T) => void;
    setLoading: (isLoading: boolean) => void;
    setError: (errorMessage: string | null) => void;
    clearError: () => void;
    refresh: () => void;
    formatNumber: (value: number, precision?: number) => string;
    formatPercentage: (value: number, precision?: number) => string;
};
