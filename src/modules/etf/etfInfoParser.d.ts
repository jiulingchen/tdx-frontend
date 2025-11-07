/**
 * ETF信息解析工具
 */
export interface EtfOverview {
    [key: string]: string | undefined;
    fundName?: string;
    fundShortName?: string;
    fundCode?: string;
    fundType?: string;
    classificationMode?: string;
    investmentType?: string;
    fundLevel?: string;
    fundSize?: string;
    listingDate?: string;
    issueDate?: string;
    maturityDate?: string;
    fundCustodian?: string;
    fundManager?: string;
    legalRepresentative?: string;
    registeredCapital?: string;
    contactPhone?: string;
    fax?: string;
    website?: string;
    registeredAddress?: string;
    investmentObjective?: string;
    investmentScope?: string;
    assetAllocation?: string;
    fundIntroduction?: string;
}
export interface FundManagerInfo {
    [key: string]: string;
}
export interface IndexInfo {
    [key: string]: string;
}
export interface SubscriptionRedemptionInfo {
    [key: string]: string | undefined;
    fundName?: string;
    subscriptionStartDate?: string;
    subscriptionEndDate?: string;
    subscriptionFee?: string;
    minPurchase?: string;
    purchaseUnit?: string;
    purchaseFee?: string;
    purchaseStartDate?: string;
    purchaseCode?: string;
    purchaseTime?: string;
    purchaseMethod?: string;
    purchaseChannel?: string;
    minRedemption?: string;
    redemptionUnit?: string;
    redemptionFee?: string;
    redemptionStartDate?: string;
    redemptionTime?: string;
    redemptionMethod?: string;
    redemptionChannel?: string;
    tradingUnit?: string;
    settlementDays?: string;
    tradingHours?: string;
    tradingMarket?: string;
    notes?: string;
}
export interface ParsedEtfInfo {
    etfOverview: EtfOverview;
    fundManagerInfo: FundManagerInfo;
    indexInfo: IndexInfo;
    subscriptionRedemption: SubscriptionRedemptionInfo;
}
/**
 * 解析ETF概况信息
 * @param content API返回的原始内容
 * @returns 解析后的ETF信息
 */
export declare function parseEtfInfo(content: string): ParsedEtfInfo;
