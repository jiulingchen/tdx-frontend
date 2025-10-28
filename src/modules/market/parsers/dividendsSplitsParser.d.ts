/**
 * 分红扩股数据解析器
 * 解析API返回的content数据，提取分红扩股相关信息
 */
export interface DividendsSplitsData {
    symbol: string;
    companyName: string;
    updateDate: string;
    potentialBonusAbility: boolean;
    potentialDividendAbility: boolean;
    potentialRightsIssueAbility: boolean;
    consecutiveNoDividendPeriods: number;
    additionalIssueCount: number;
    additionalIssueTotalAmount: string;
    dividendCount: number;
    dividendTotalAmount: string;
    bonusCount: number;
    capitalExpansionMultiple: string;
    rightsIssueCount: number;
    rightsIssueTotalAmount: string;
    dividendHistory: DividendRecord[];
}
export interface DividendRecord {
    year: string;
    dividendPlan: string;
    roe: string;
    eps: string;
    dividendPayoutRatio: string;
    status: string;
    registrationDate?: string;
    announcementDate?: string;
    exDividendDate?: string;
    paymentDate?: string;
    remarks?: string;
}
/**
 * 解析分红扩股数据
 * @param content - API返回的原始content数据
 * @returns 解析后的结构化数据
 */
export declare function parseDividendsSplits(content: string): DividendsSplitsData;
/**
 * 格式化金额显示
 */
export declare function formatAmount(amount: string): string;
/**
 * 格式化日期显示
 */
export declare function formatDate(dateStr: string): string;
