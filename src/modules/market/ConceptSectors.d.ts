import { type ConceptTableData } from '@/modules/market/conceptSectorsTableParser';
export interface ConceptData {
    headers?: string[];
    rows?: any[][];
    summary?: Array<{
        label: string;
        value: string;
        type?: 'positive' | 'negative' | 'neutral';
    }>;
    hotConcepts?: Array<{
        name: string;
        change?: string;
        type?: 'hot' | 'rising' | 'falling' | 'stable';
    }>;
    trends?: Array<{
        concept: string;
        change: string;
        details: string[];
    }>;
    rawContent?: string;
}
export interface ConceptSectorsProps {
    data?: ConceptData;
    importance?: string;
    date?: string;
    source?: string;
    originalContent?: string;
}
export declare function useConceptSectors(props: ConceptSectorsProps): {
    isOriginalOpen: import("vue").Ref<boolean, boolean>;
    isTableView: import("vue").Ref<boolean, boolean>;
    conceptData: import("vue").ComputedRef<any[][]>;
    tableHeaders: import("vue").ComputedRef<string[]>;
    summaryData: import("vue").ComputedRef<{
        label: string;
        value: string;
        type?: "positive" | "negative" | "neutral";
    }[]>;
    hotConcepts: import("vue").ComputedRef<{
        name: string;
        change?: string;
        type?: "hot" | "rising" | "falling" | "stable";
    }[]>;
    trendData: import("vue").ComputedRef<{
        label: string;
        value: number;
    }[]>;
    tableData: import("vue").ComputedRef<ConceptTableData | null>;
    hasAnyData: import("vue").ComputedRef<string | true | undefined>;
    getImportanceType: (importance: string) => string;
    getImportanceTagType: (importance: string) => string;
    getImportanceText: (importance: string) => string;
    getImportanceFromDescription: (description: string) => "high" | "medium" | "low";
    getCategoryFromDescription: (description: string) => string;
    getSummaryValueClass: (type?: string) => string;
    getConceptType: (type?: string) => string;
    getTrendClass: (value: number) => "trend-positive" | "trend-negative" | "trend-neutral";
};
