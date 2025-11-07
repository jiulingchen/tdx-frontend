/**
 * 通用实时报价数据接口
 */
export interface RealTimeQuoteData {
    symbol: string;
    name: string;
    market: string;
    lastPrice: number;
    change: number;
    changePercent: number;
    volume: number;
    turnover: number;
    open: number;
    high: number;
    low: number;
    prevClose: number;
    updateTime: string;
}
/**
 * 通用实时报价组件Props
 */
export interface RealTimeQuoteProps {
    symbol?: string;
    market?: string;
    quote?: RealTimeQuoteData;
    autoRefreshInterval?: number;
    showRefreshControls?: boolean;
    priceDecimals?: number;
    fetchData?: (symbol: string, market: string) => Promise<RealTimeQuoteData>;
    isEtfMode?: boolean;
    isCbMode?: boolean;
}
