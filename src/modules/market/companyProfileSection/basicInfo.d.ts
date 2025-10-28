export interface BasicInfoProps {
    basicInfo: {
        companyName: string;
        englishName: string;
        shortName: string;
        formerName?: string;
        relatedListing?: string;
        code: string;
        industry: string;
        securityCategory?: string;
        relatedIndices?: string;
        listDate: string;
        foundDate: string;
        capital: string;
        legal: string;
        generalManager?: string;
        secretary: string;
        securitiesRepresentative?: string;
        phone: string;
        fax: string;
        website: string;
        email: string;
        regAddress: string;
        officeAddress: string;
        auditFirm: string;
    };
    formatUrl: (url: string) => string;
}
export declare function useBasicInfo(props: BasicInfoProps): {
    hasAnyData: import("vue").ComputedRef<string>;
};
