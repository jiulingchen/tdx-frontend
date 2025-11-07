export interface EtfInfo {
    symbol: string;
    name: string;
    market: 'SH' | 'SZ';
    price?: number;
    change?: number;
    changePercent?: number;
    volume?: number;
    amount?: number;
    pe?: number;
    pb?: number;
    dividendYield?: number;
    nav?: number;
    premiumRate?: number;
}
