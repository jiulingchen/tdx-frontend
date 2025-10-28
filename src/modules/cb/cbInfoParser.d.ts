/**
 * 可转债信息解析工具
 */
export interface BondOverview {
    [key: string]: string | undefined;
    bondCode?: string;
    bondName?: string;
    bondFullName?: string;
    issuer?: string;
    bondType?: string;
    tradingMarket?: string;
    issueSize?: string;
    term?: string;
    issuePrice?: string;
    latestSize?: string;
    issueMethod?: string;
    underwritingMethod?: string;
    interestMethod?: string;
    firstRate?: string;
    latestConversionPrice?: string;
    latestRate?: string;
    bondCreditRating?: string;
    主体CreditRating?: string;
    interestStartDate?: string;
    interestEndDate?: string;
    issueDate?: string;
    listingDate?: string;
    conversionStartDate?: string;
    conversionEndDate?: string;
    redemptionDate?: string;
    delistingDate?: string;
    redemptionMethod?: string;
    hasRights?: string;
    hasDebtPlan?: string;
    isGuaranteed?: string;
    rateClause?: string;
    leadUnderwriter?: string;
    creditRatingAgency?: string;
}
export interface IssuerInfo {
    [key: string]: string;
}
export interface SameIssuer {
    [key: string]: string;
}
export interface BondInfo {
    bondOverview: BondOverview;
    issuerInfo: IssuerInfo;
    sameIssuer: SameIssuer;
}
/**
 * 解析债券概况信息
 * @param content API返回的原始内容
 * @returns 解析后的债券信息
 */
export declare function parseBondInfo(content: string): BondInfo;
