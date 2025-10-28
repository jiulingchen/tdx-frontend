import type { StrategyInfo, StrategySignal } from '@/modules/strategy/strategy';
export declare function useStrategyDetail(): {
    name: import("vue").ComputedRef<string>;
    loading: import("vue").Ref<boolean, boolean>;
    item: import("vue").Ref<{
        name: string;
        description?: string | undefined;
        version?: string | undefined;
        author?: string | undefined;
        tags?: string[] | undefined;
        params?: Record<string, import("@/modules/strategy/strategy").StrategyParamSchemaField> | undefined;
        examples?: {
            title?: string | undefined;
            params: Record<string, any>;
        }[] | undefined;
        is_builtin?: boolean | undefined;
    } | null, StrategyInfo | {
        name: string;
        description?: string | undefined;
        version?: string | undefined;
        author?: string | undefined;
        tags?: string[] | undefined;
        params?: Record<string, import("@/modules/strategy/strategy").StrategyParamSchemaField> | undefined;
        examples?: {
            title?: string | undefined;
            params: Record<string, any>;
        }[] | undefined;
        is_builtin?: boolean | undefined;
    } | null>;
    formModel: import("vue").Ref<Record<string, any>, Record<string, any>>;
    running: import("vue").Ref<boolean, boolean>;
    runError: import("vue").Ref<string | null, string | null>;
    signals: import("vue").Ref<{
        [x: string]: any;
        symbol: string;
        market: string;
        signal: string;
        confidence?: number | undefined;
        timestamp?: string | undefined;
    }[], StrategySignal[] | {
        [x: string]: any;
        symbol: string;
        market: string;
        signal: string;
        confidence?: number | undefined;
        timestamp?: string | undefined;
    }[]>;
    validateErrors: import("vue").Ref<string[], string[]>;
    timelineRef: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    distRef: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    timelineChart: {
        chartInstance: import("vue").Ref<any, any>;
        isInitialized: import("vue").Ref<boolean, boolean>;
        initChart: () => Promise<void>;
        setOption: (option: any) => void;
        resize: () => void;
        dispose: () => void;
    };
    distChart: {
        chartInstance: import("vue").Ref<any, any>;
        isInitialized: import("vue").Ref<boolean, boolean>;
        initChart: () => Promise<void>;
        setOption: (option: any) => void;
        resize: () => void;
        dispose: () => void;
    };
    validate: () => boolean;
    onSubmit: (v: Record<string, any>) => Promise<void>;
    downloadJSON: () => void;
    downloadCSV: () => void;
    renderCharts: () => void;
};
