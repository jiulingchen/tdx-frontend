interface LatestTipData {
    indicatorsTable?: {
        title?: string;
        headers: string[];
        rows: any[];
    };
    metricsSummary?: string[];
    latestEvents?: {
        announcements?: string[];
        reports?: string[];
        dividends?: string[];
        specials?: string[];
    };
    additionalTables?: Array<{
        title: string;
        type: string;
        headers: string[];
        rows: any[];
    }>;
}
export interface ComplexTableProps {
    data?: LatestTipData;
}
export declare function useComplexTable(props: ComplexTableProps): {
    isNumeric: (val: unknown) => boolean;
    classifyNumeric: (val: unknown) => "num num-down" | "num num-up" | "num";
    getRatingClass: (rating: string) => "" | "rating-buy" | "rating-add" | "rating-neutral" | "rating-sell";
    splitMetricParts: (line: string) => {
        text: string;
        type: string;
    }[];
};
export {};
