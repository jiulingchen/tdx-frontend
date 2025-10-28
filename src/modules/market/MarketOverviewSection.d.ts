export interface MarketOverview {
    szCount: number;
    shCount: number;
    totalVolume: number;
    totalAmount: number;
}
export interface Props {
    overview: MarketOverview;
}
export interface Emits {
    (e: 'refresh'): void;
}
export declare function useMarketOverviewSection(emit: (e: 'refresh') => void): {
    handleRefresh: () => void;
    formatVolume: (volume: number) => string;
    formatAmount: (amount: number) => string;
};
