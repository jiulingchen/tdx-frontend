export interface CompanyOverviewProps {
    content?: string;
    symbol?: string;
}
export declare function useCompanyOverview(props: CompanyOverviewProps): {
    activeCollapseItems: import("vue").Ref<string[], string[]>;
    getBasicInfoCount: () => number;
    getBusinessInfoCount: () => number;
    getIpoInfoCount: () => number;
    basicInfo: import("vue").ComputedRef<{
        companyName: any;
        englishName: any;
        shortName: any;
        code: any;
        industry: any;
        listDate: any;
        foundDate: any;
        capital: any;
        legal: any;
        secretary: any;
        phone: any;
        fax: any;
        website: any;
        email: any;
        regAddress: any;
        officeAddress: any;
        auditFirm: any;
    }>;
    businessInfo: import("vue").ComputedRef<{
        scope: any;
        main: any;
        intro: any;
        history: any;
    }>;
    ipoInfo: import("vue").ComputedRef<{
        listDate: any;
        onlineIssueDate: any;
        firstOpen: any;
        firstClose: any;
        issuePrice: any;
        faceValue: any;
        method: any;
        issueVolume: any;
        issueFee: any;
        netProceeds: any;
        totalMv: any;
        oldShareholderVolume: any;
        oldShareholderRatio: any;
        secondaryMarketRate: any;
        onlineOversubscription: any;
        offlineOversubscription: any;
        offlineValidVolume: any;
        paidUpShares: any;
        abandonedShares: any;
        dilutedPe: any;
        weightedPe: any;
        underwriter: any;
        sponsor: any;
    }>;
    issueVolume: import("vue").ComputedRef<string>;
    totalMv: import("vue").ComputedRef<string>;
    companies: import("vue").ComputedRef<any>;
    relatedPreview: import("vue").ComputedRef<string>;
    formatUrl: (url: string) => string;
    tagType: (relationship: string) => "" | "success" | "warning" | "danger" | "info" | "primary";
};
