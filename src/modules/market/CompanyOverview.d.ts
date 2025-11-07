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
        companyName: string;
        englishName: string;
        shortName: string;
        code: string;
        industry: string;
        listDate: string;
        foundDate: string;
        capital: string;
        legal: string;
        secretary: string;
        phone: string;
        fax: string;
        website: string;
        email: string;
        regAddress: string;
        officeAddress: string;
        auditFirm: string;
    }>;
    businessInfo: import("vue").ComputedRef<{
        scope: string;
        main: string;
        intro: string;
        history: string;
    }>;
    ipoInfo: import("vue").ComputedRef<{
        listDate: string;
        onlineIssueDate: string;
        firstOpen: string;
        firstClose: string;
        issuePrice: string;
        faceValue: string;
        method: string;
        issueVolume: string;
        issueFee: string;
        netProceeds: string;
        totalMv: string;
        oldShareholderVolume: string;
        oldShareholderRatio: string;
        secondaryMarketRate: string;
        onlineOversubscription: string;
        offlineOversubscription: string;
        offlineValidVolume: string;
        paidUpShares: string;
        abandonedShares: string;
        dilutedPe: string;
        weightedPe: string;
        underwriter: string;
        sponsor: string;
    }>;
    issueVolume: import("vue").ComputedRef<string>;
    totalMv: import("vue").ComputedRef<string>;
    companies: import("vue").ComputedRef<import("@/modules/market").RelatedCompany[]>;
    relatedPreview: import("vue").ComputedRef<string>;
    formatUrl: (url: string) => string;
    tagType: (relationship: string) => "" | "success" | "warning" | "danger" | "info" | "primary";
};
