export declare function useFactors(): {
    keyword: import("vue").Ref<string, string>;
    groups: import("vue").Ref<{
        name: string;
        factors: string[];
    }[], {
        name: string;
        factors: string[];
    }[] | {
        name: string;
        factors: string[];
    }[]>;
    activeFactor: import("vue").Ref<string, string>;
    filteredGroups: import("vue").ComputedRef<{
        name: string;
        factors: string[];
    }[]>;
    profile: import("vue").Ref<{
        description?: string | undefined;
        params?: any;
    } | null, {
        description?: string;
        params?: any;
    } | {
        description?: string | undefined;
        params?: any;
    } | null>;
    paramSchema: import("vue").ComputedRef<any>;
    paramsState: import("vue").Ref<Record<string, any>, Record<string, any>>;
    onParamsChange: (v: Record<string, any>) => void;
    btRange: import("vue").Ref<[Date, Date] | null, [Date, Date] | null>;
    btSymbol: import("vue").Ref<string, string>;
    btLoading: import("vue").Ref<boolean, boolean>;
    equityRef: import("vue").Ref<HTMLDivElement | null, HTMLDivElement | null>;
    metrics: import("vue").Ref<{
        annReturn: number;
        maxDD: number;
        sharpe: number;
        ic: number;
        ir: number;
        winRate: number;
    }, {
        annReturn: number;
        maxDD: number;
        sharpe: number;
        ic: number;
        ir: number;
        winRate: number;
    } | {
        annReturn: number;
        maxDD: number;
        sharpe: number;
        ic: number;
        ir: number;
        winRate: number;
    }>;
    loadGroups: () => Promise<void>;
    loadProfile: () => Promise<void>;
    renderEquity: (dates: string[], eq: number[]) => void;
    calcMetricsFromEquity: (eq: number[]) => {
        annReturn: number;
        maxDD: number;
        sharpe: number;
        ic: number;
        ir: number;
        winRate: number;
    };
    runPreview: () => Promise<void>;
    onSelectFactor: (f: string) => void;
};
