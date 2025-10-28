export interface IntegrityMetric {
    key: string;
    value: number;
}
export interface LogItem {
    time: string;
    level: 'INFO' | 'WARN' | 'ERROR';
    message: string;
    source?: string;
}
export interface DataQuality {
    date: string;
    missing: number;
    duplicate: number;
    invalid: number;
    total: number;
}
export declare function useToolbox(): {
    integrity: import("vue").Ref<{
        key: string;
        value: number;
    }[], IntegrityMetric[] | {
        key: string;
        value: number;
    }[]>;
    missingRate: import("vue").Ref<number, number>;
    duplicateRate: import("vue").Ref<number, number>;
    logStats: import("vue").Ref<{
        INFO: number;
        WARN: number;
        ERROR: number;
    }, {
        INFO: number;
        WARN: number;
        ERROR: number;
    } | {
        INFO: number;
        WARN: number;
        ERROR: number;
    }>;
    logs: import("vue").Ref<{
        time: string;
        level: "INFO" | "WARN" | "ERROR";
        message: string;
        source?: string | undefined;
    }[], LogItem[] | {
        time: string;
        level: "INFO" | "WARN" | "ERROR";
        message: string;
        source?: string | undefined;
    }[]>;
    dataQuality: import("vue").Ref<{
        date: string;
        missing: number;
        duplicate: number;
        invalid: number;
        total: number;
    }[], DataQuality[] | {
        date: string;
        missing: number;
        duplicate: number;
        invalid: number;
        total: number;
    }[]>;
    errorTrend: import("vue").Ref<{
        date: string;
        count: number;
        level: string;
    }[], {
        date: string;
        count: number;
        level: string;
    }[] | {
        date: string;
        count: number;
        level: string;
    }[]>;
    refreshing: import("vue").Ref<boolean, boolean>;
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    qualityChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    trendChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    sourceChart: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    fetchDataQuality: () => Promise<void>;
    renderCharts: () => void;
    refresh: () => Promise<void>;
    resize: () => void;
};
