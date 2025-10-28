export interface LatestTipsProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
}
export declare const useLatestTips: (props: LatestTipsProps) => {
    activeTab: import("vue").Ref<string, string>;
    activeCollapseItems: import("vue").Ref<number[], number[]>;
    loading: import("vue").Ref<boolean, boolean>;
    tipsData: import("vue").Ref<any[], any[]>;
    basicInfo: import("vue").ComputedRef<import("@/modules/market/companyProfile").BasicInfo>;
    latestReminderData: import("vue").Ref<any, any>;
    latestReminderImportance: import("vue").Ref<string, string>;
    latestReminderDate: import("vue").Ref<string, string>;
    latestReminderSource: import("vue").Ref<string, string>;
    latestReminderOriginal: import("vue").Ref<string, string>;
    hasLatestReminder: import("vue").ComputedRef<boolean>;
    institutionalHoldingsData: import("vue").Ref<any, any>;
    institutionalHoldingsImportance: import("vue").Ref<string, string>;
    institutionalHoldingsDate: import("vue").Ref<string, string>;
    institutionalHoldingsSource: import("vue").Ref<string, string>;
    institutionalHoldingsOriginal: import("vue").Ref<string, string>;
    hasInstitutionalHoldings: import("vue").ComputedRef<boolean>;
    conceptSectorsData: import("vue").Ref<any, any>;
    conceptSectorsImportance: import("vue").Ref<string, string>;
    conceptSectorsDate: import("vue").Ref<string, string>;
    conceptSectorsSource: import("vue").Ref<string, string>;
    conceptSectorsOriginal: import("vue").Ref<string, string>;
    hasConceptSectors: import("vue").ComputedRef<boolean>;
    riskWarningData: import("vue").Ref<any, any>;
    riskWarningImportance: import("vue").Ref<string, string>;
    riskWarningDate: import("vue").Ref<string, string>;
    riskWarningSource: import("vue").Ref<string, string>;
    riskWarningOriginal: import("vue").Ref<string, string>;
    hasRiskWarning: import("vue").ComputedRef<boolean>;
    fetchLatestTips: () => Promise<void>;
    refresh: () => Promise<void>;
};
