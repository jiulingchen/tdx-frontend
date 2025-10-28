interface RiskWarningData {
    headers?: string[];
    rows?: any[][];
    summary?: Array<{
        label: string;
        value: string;
        type?: 'high' | 'medium' | 'low' | 'neutral';
    }>;
    categories?: Array<{
        name: string;
        description: string;
        level: 'high' | 'medium' | 'low';
        type: 'financial' | 'operational' | 'market' | 'regulatory' | 'other';
        details?: string[];
    }>;
    reminders?: Array<{
        title: string;
        content: string;
        severity: 'high' | 'medium' | 'low';
    }>;
    rawContent?: string;
    content?: string;
}
interface RiskWarningProps {
    data?: RiskWarningData | any;
    importance?: string;
    date?: string;
    source?: string;
    originalContent?: string;
}
export declare const useRiskWarning: (props: RiskWarningProps) => {
    parsedData: import("vue").ComputedRef<any>;
    riskContent: import("vue").ComputedRef<any>;
    riskCategories: import("vue").ComputedRef<any>;
    riskIndicators: import("vue").ComputedRef<any>;
    indicatorHeaders: import("vue").ComputedRef<any>;
    riskSummary: import("vue").ComputedRef<any>;
    riskReminders: import("vue").ComputedRef<any>;
    hasAnyData: import("vue").ComputedRef<any>;
    getImportanceType: (importance: string) => string;
    getImportanceText: (importance: string) => string;
    formatDate: (d: any) => string;
    getCategoryIcon: (type: string) => string;
    getCategoryType: (type: string) => string;
    getRiskLevelType: (level: string) => string;
    getReminderType: (severity: string) => string;
    isNumeric: (val: unknown) => boolean;
    classifyNumeric: (val: unknown) => "num num-down" | "num num-up" | "num";
    getRiskCellClass: (colIndex: number, cell: any) => "" | "cell-high-risk" | "cell-medium-risk" | "cell-low-risk" | "cell-warning" | "cell-attention";
    getValueClass: (value: string, type?: string) => "value-neutral" | "value-high-risk" | "value-medium-risk" | "value-low-risk";
    shouldAnimateCell: (colIndex: number, cell: any) => boolean;
};
export { default as RiskWarning } from '@/components/Market/RiskWarning/RiskWarning.vue';
export type { default as RiskWarningProps } from '@/components/Market/RiskWarning/RiskWarning.vue';
