import { type ParsedFinancialContent } from "@/services/financialService";
export interface LatestTipsProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
}
export declare function useLatestTips(props: LatestTipsProps): {
    financialData: import("vue").Ref<{
        financialIndicators: {
            mainIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            solvencyIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            operationalIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            profitabilityIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            growthIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
        };
        reportSummary: {
            reportDate: string;
            balanceSheet: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                }>;
            }[];
            incomeStatement: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                }>;
            }[];
            cashFlowStatement: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                }>;
            }[];
        };
        subjectChanges: {
            title: string;
            description: string;
            date: string;
            source: string;
            type: string;
        }[];
        ringAnalysis: {
            period: string;
            items: {
                title: string;
                description: string;
                date: string;
                source: string;
                type: string;
            }[];
        };
    } | null, ParsedFinancialContent | {
        financialIndicators: {
            mainIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            solvencyIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            operationalIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            profitabilityIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
            growthIndicators: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                    change?: number;
                }>;
            }[];
        };
        reportSummary: {
            reportDate: string;
            balanceSheet: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                }>;
            }[];
            incomeStatement: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                }>;
            }[];
            cashFlowStatement: {
                name: string;
                values: Record<string, {
                    value: number | string;
                    unit?: string;
                }>;
            }[];
        };
        subjectChanges: {
            title: string;
            description: string;
            date: string;
            source: string;
            type: string;
        }[];
        ringAnalysis: {
            period: string;
            items: {
                title: string;
                description: string;
                date: string;
                source: string;
                type: string;
            }[];
        };
    } | null>;
    activeTab: import("vue").Ref<string, string>;
    activeCollapseItems: import("vue").Ref<number[], number[]>;
    loading: import("vue").Ref<boolean, boolean>;
    getCurrentTips: import("vue").ComputedRef<any>;
    latestReminderData: import("vue").ComputedRef<any>;
    latestReminderImportance: import("vue").ComputedRef<any>;
    latestReminderDate: import("vue").ComputedRef<any>;
    latestReminderSource: import("vue").ComputedRef<any>;
    latestReminderOriginal: import("vue").ComputedRef<any>;
    institutionalHoldingsData: import("vue").ComputedRef<any>;
    institutionalHoldingsImportance: import("vue").ComputedRef<any>;
    institutionalHoldingsDate: import("vue").ComputedRef<any>;
    institutionalHoldingsSource: import("vue").ComputedRef<any>;
    institutionalHoldingsOriginal: import("vue").ComputedRef<any>;
    conceptSectorsData: import("vue").ComputedRef<any>;
    conceptSectorsImportance: import("vue").ComputedRef<any>;
    conceptSectorsDate: import("vue").ComputedRef<any>;
    conceptSectorsSource: import("vue").ComputedRef<any>;
    conceptSectorsOriginal: import("vue").ComputedRef<any>;
    riskWarningData: import("vue").ComputedRef<any>;
    riskWarningImportance: import("vue").ComputedRef<any>;
    riskWarningDate: import("vue").ComputedRef<any>;
    riskWarningSource: import("vue").ComputedRef<any>;
    riskWarningOriginal: import("vue").ComputedRef<any>;
    tipsData: import("vue").ComputedRef<any[]>;
    hasLatestReminder: import("vue").ComputedRef<boolean>;
    hasInstitutionalHoldings: import("vue").ComputedRef<boolean>;
    hasConceptSectors: import("vue").ComputedRef<boolean>;
    hasRiskWarning: import("vue").ComputedRef<boolean>;
    hasStructuredTips: import("vue").ComputedRef<boolean>;
    fetchLatestTips: () => Promise<void>;
    refresh: () => void;
    handleTabChange: (tabName: string) => void;
    fetchFinancialDataForSymbol: () => Promise<void>;
    basicInfo: import("vue").ComputedRef<import("@/modules/market/companyProfile").BasicInfo>;
};
