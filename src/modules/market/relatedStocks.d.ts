import type { RelatedStocksData, RelatedStocksProps } from './types/relatedStocksTypes';
export declare function useRelatedStocks(props: RelatedStocksProps): {
    loading: import("vue").Ref<boolean, boolean>;
    error: import("vue").Ref<string | null, string | null>;
    data: import("vue").Ref<{
        sameMajorShareholder: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
        sameIndustry: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
        similarShareCapital: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
        sameRegion: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
    } | null, RelatedStocksData | {
        sameMajorShareholder: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
        sameIndustry: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
        similarShareCapital: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
        sameRegion: {
            code: string;
            name: string;
            reason?: string | undefined;
            market?: string | undefined;
            rank?: string | undefined;
            eps?: string | undefined;
            bvps?: string | undefined;
            revenue?: string | undefined;
            operatingProfit?: string | undefined;
            netProfit?: string | undefined;
            netProfitGrowth?: string | undefined;
        }[];
    } | null>;
    hasData: import("vue").ComputedRef<boolean>;
    fetchData: (forceRefresh?: boolean) => Promise<RelatedStocksData | undefined>;
};
