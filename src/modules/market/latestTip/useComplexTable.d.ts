import { type ComputedRef } from 'vue';
interface ComplexTableData {
    latestEvents?: {
        announcements?: any[];
        reports?: any[];
        dividends?: any[];
        specials?: any[];
    };
    additionalTables?: Array<{
        type: string;
        [key: string]: any;
    }>;
    [key: string]: any;
}
interface ComplexTableProps {
    data: ComplexTableData;
}
export interface ComplexTableReturn {
    hasLatestEvents: ComputedRef<boolean>;
    earningsTables: ComputedRef<any[]>;
    ratingsTables: ComputedRef<any[]>;
    otherTables: ComputedRef<any[]>;
    isNumeric: (value: any) => boolean;
    classifyNumeric: (value: number) => string;
    getRatingClass: (rating: string) => string;
}
export declare function useComplexTable(props: ComplexTableProps): ComplexTableReturn;
export {};
