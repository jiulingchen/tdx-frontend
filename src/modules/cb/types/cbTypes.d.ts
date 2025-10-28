/**
 * 可转债数据服务类型定义
 */
export interface CbQueryParams {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export interface ConvertibleBondBasicInfo {
    symbol: string;
    name: string;
    underlyingSymbol: string;
    underlyingName: string;
    market: 'SH' | 'SZ';
    issueDate: string;
    maturityDate: string;
    issuePrice: number;
    faceValue: number;
    issueAmount: number;
    conversionPrice: number;
    conversionRatio: number;
    conversionStartDate: string;
    conversionEndDate: string;
    creditRating: string;
    ratingAgency: string;
    ratingDate: string;
}
export interface ConvertibleBondQuote {
    symbol: string;
    name: string;
    market: 'SH' | 'SZ';
    lastPrice: number;
    change: number;
    changePercent: number;
    volume: number;
    turnover: number;
    open: number;
    high: number;
    low: number;
    prevClose: number;
    conversionPremium: number;
    bondYield: number;
    impliedVolatility: number;
    underlyingPrice: number;
    underlyingChange: number;
    underlyingChangePercent: number;
    updateTime: string;
}
export interface CbQuoteApiResponse {
    symbol: string;
    market: 'SH' | 'SZ';
    name: string;
    last: string;
    open: string;
    high: string;
    low: string;
    pre_close: string;
    volume: string;
    amount: string;
    timestamp: string;
}
export interface ConversionTerms {
    symbol: string;
    conversionPrice: number;
    conversionRatio: number;
    conversionStartDate: string;
    conversionEndDate: string;
    priceAdjustmentClauses: PriceAdjustmentClause[];
    conversionRestrictions: string[];
}
export interface PriceAdjustmentClause {
    trigger: string;
    adjustment: string;
    effectiveDate: string;
    description: string;
}
export interface CallTerms {
    symbol: string;
    conditionalCall: ConditionalCallTerms;
    maturityCall: MaturityCallTerms;
}
export interface ConditionalCallTerms {
    triggerPrice: number;
    triggerCondition: string;
    callPrice: number;
    callStartDate: string;
    callEndDate: string;
    noticeDays: number;
}
export interface MaturityCallTerms {
    callPrice: number;
    callDate: string;
    description: string;
}
export interface PutTerms {
    symbol: string;
    conditionalPut: ConditionalPutTerms;
    maturityPut: MaturityPutTerms;
}
export interface ConditionalPutTerms {
    triggerPrice: number;
    triggerCondition: string;
    putPrice: number;
    putStartDate: string;
    putEndDate: string;
    noticeDays: number;
}
export interface MaturityPutTerms {
    putPrice: number;
    putDate: string;
    description: string;
}
export interface ConvertibleBondData {
    basicInfo: ConvertibleBondBasicInfo;
    quote: ConvertibleBondQuote;
    conversionTerms: ConversionTerms;
    callTerms: CallTerms;
    putTerms: PutTerms;
}
export interface ConvertibleBondListItem {
    symbol: string;
    name: string;
    market: 'SH' | 'SZ';
    issue_date: string;
    list_date: string;
    issue_scale: string;
    credit_rating: string;
    underlyingSymbol?: string;
    underlyingName?: string;
    lastPrice?: number;
    changePercent?: number;
    conversionPremium?: number;
    bondYield?: number;
    volume?: number;
    updateTime?: string;
}
export interface CbFilterConditions {
    market?: 'SH' | 'SZ';
    conversionPremiumRange?: [number, number];
    bondYieldRange?: [number, number];
    volumeRange?: [number, number];
    maturityRange?: [string, string];
    creditRating?: string[];
}
export interface CbSortOptions {
    field: 'lastPrice' | 'changePercent' | 'conversionPremium' | 'bondYield' | 'volume' | 'maturityDate';
    order: 'asc' | 'desc';
}
export interface CbPaginationParams {
    page: number;
    size: number;
    sort?: CbSortOptions;
    filter?: CbFilterConditions;
}
export interface CbPaginationResponse {
    items: ConvertibleBondListItem[];
    total?: number;
    count?: number;
    page: number;
    size: number;
    hasMore: boolean;
}
export interface CbHistoricalData {
    symbol: string;
    date: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    turnover: number;
    conversionPremium: number;
    bondYield: number;
}
export interface CbComponentProps {
    symbol?: string;
    market?: 'SH' | 'SZ';
    limit?: number;
}
export interface CbApiResponse<T = any> {
    success: boolean;
    data?: T;
    message?: string;
    code?: number;
}
export interface CbError {
    code: string;
    message: string;
    details?: any;
}
export interface CbPerformanceMetrics {
    fetchTime: number;
    parseTime: number;
    renderTime: number;
    cacheHitRate: number;
    errorRate: number;
}
