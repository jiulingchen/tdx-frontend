export interface RelatedStockItem {
    code: string;
    name: string;
    reason?: string;
    market?: string;
    rank?: string;
    eps?: string;
    bvps?: string;
    revenue?: string;
    operatingProfit?: string;
    netProfit?: string;
    netProfitGrowth?: string;
}
export interface RelatedStocksData {
    sameMajorShareholder: RelatedStockItem[];
    sameIndustry: RelatedStockItem[];
    similarShareCapital: RelatedStockItem[];
    sameRegion: RelatedStockItem[];
}
export interface RelatedStocksProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
