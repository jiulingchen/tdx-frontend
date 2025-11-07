export interface BasicInfo {
    companyName: string;
    englishName: string;
    shortName: string;
    formerName: string;
    relatedListing: string;
    code: string;
    industry: string;
    securityCategory: string;
    relatedIndices: string;
    listDate: string;
    foundDate: string;
    capital: string;
    legal: string;
    generalManager: string;
    secretary: string;
    securitiesRepresentative: string;
    phone: string;
    fax: string;
    website: string;
    email: string;
    regAddress: string;
    officeAddress: string;
    auditFirm: string;
}
export interface BusinessInfo {
    scope: string;
    main: string;
    intro: string;
    history: string;
}
export interface IpoInfo {
    listDate: string;
    onlineIssueDate: string;
    firstOpen: string;
    firstClose: string;
    issuePrice: string;
    faceValue: string;
    method: string;
    issueVolume: string;
    issueVolumeUnit: string;
    issueVolumeAbs: string;
    totalMv: string;
    issueFee: string;
    netProceeds: string;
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
}
export interface RelatedCompany {
    date?: string;
    name: string;
    relationship: string;
    ownership?: string;
    investBegin?: string;
    investEnd?: string;
    business?: string;
    description?: string;
}
export interface ParsedProfile {
    basic: BasicInfo;
    business: BusinessInfo;
    ipo: IpoInfo;
    related: RelatedCompany[];
}
export interface Props {
    symbol?: string;
    market?: 'SH' | 'SZ';
}
export declare const defaultProps: Props;
/**
 * 公司概况信息处理Hook
 * @param props 组件属性
 * @returns 公司概况相关信息
 */
export declare const useCompanyProfile: (props: Props) => {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    basicInfo: import("vue").ComputedRef<BasicInfo>;
    businessInfo: import("vue").ComputedRef<BusinessInfo>;
    ipoInfo: import("vue").ComputedRef<IpoInfo>;
    ipoView: import("vue").ComputedRef<{
        issueVolume: string;
        totalMv: string;
    }>;
    companies: import("vue").ComputedRef<RelatedCompany[]>;
    relatedSectionPreview: import("vue").ComputedRef<any>;
    refresh: () => Promise<void>;
    formatUrl: (url: string) => string;
    tagType: import("vue").ComputedRef<"warning" | "primary" | "success" | "danger">;
};
