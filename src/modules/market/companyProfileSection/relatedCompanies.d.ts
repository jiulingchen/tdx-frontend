import type { RelatedCompany } from '@/modules/market/companyProfile';
export interface RelatedCompaniesProps {
    companies?: RelatedCompany[];
    relatedSectionPreview?: string;
    rawContent?: string;
}
export declare function useRelatedCompanies(props: RelatedCompaniesProps): {
    searchKeyword: import("vue").Ref<string, string>;
    selectedRelationType: import("vue").Ref<string, string>;
    currentPage: import("vue").Ref<number, number>;
    pageSize: import("vue").Ref<number, number>;
    parsedCompanies: import("vue").ComputedRef<RelatedCompany[]>;
    filteredCompanies: import("vue").ComputedRef<RelatedCompany[]>;
    filteredPaginatedCompanies: import("vue").ComputedRef<RelatedCompany[]>;
    headerCellStyle: {
        background: string;
        color: string;
        fontWeight: string;
        fontSize: string;
        borderBottom: string;
        padding: string;
    };
    rowStyle: {
        height: string;
        transition: string;
    };
    handleSizeChange: (val: number) => void;
    handleCurrentChange: (val: number) => void;
    resetFilters: () => void;
    formatDate: (date: string) => string;
    formatMoney: (money: string) => string;
    getTagType: (relationship: string) => string;
    getCompanyType: (name: string) => string;
};
